/**
 * ROUTA — Script de creación de usuarios de prueba
 * ─────────────────────────────────────────────────────────────────────────────
 * Crea dos usuarios raíz en Supabase Auth para testing:
 *   • turista@routa.test   (viajero)
 *   • proveedor@routa.test (agencia/guía)
 *
 * Uso:
 *   npx tsx scripts/create-test-users.ts
 *
 * Requisitos:
 *   - NEXT_PUBLIC_SUPABASE_URL en .env.local
 *   - SUPABASE_SERVICE_ROLE_KEY en .env.local   ← clave secreta del proyecto
 *
 * La SUPABASE_SERVICE_ROLE_KEY la encuentras en:
 *   Supabase Dashboard → Project Settings → API → service_role secret
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { createClient } from "@supabase/supabase-js";
import * as fs from "fs";
import * as path from "path";
import * as dotenv from "dotenv";

// Cargar variables de entorno
dotenv.config({ path: path.join(process.cwd(), ".env.local") });

const SUPABASE_URL        = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SERVICE_ROLE_KEY    = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error("❌ Faltan variables de entorno:");
  if (!SUPABASE_URL)     console.error("   - NEXT_PUBLIC_SUPABASE_URL");
  if (!SERVICE_ROLE_KEY) console.error("   - SUPABASE_SERVICE_ROLE_KEY  ← agregar a .env.local");
  process.exit(1);
}

// ─── Credenciales de los usuarios de prueba ───────────────────────────────────
const TEST_USERS = [
  {
    email:    "turista@routa.test",
    password: "Routa2026!turista",
    role:     "turista",
    metadata: { full_name: "María Turista (Test)", role: "traveler" },
  },
  {
    email:    "proveedor@routa.test",
    password: "Routa2026!proveedor",
    role:     "proveedor",
    metadata: { full_name: "Carlos Proveedor (Test)", role: "provider" },
  },
];

async function main() {
  // Admin client (bypasa RLS)
  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  console.log("🚀 Creando usuarios de prueba en Supabase...\n");

  const created: Record<string, string> = {};

  for (const user of TEST_USERS) {
    console.log(`📧 Procesando: ${user.email}`);

    // Verificar si ya existe
    const { data: existing } = await supabase.auth.admin.listUsers();
    const found = existing?.users?.find((u) => u.email === user.email);

    if (found) {
      console.log(`   ✅ Ya existe con ID: ${found.id}`);
      created[user.role] = found.id;
      continue;
    }

    // Crear usuario
    const { data, error } = await supabase.auth.admin.createUser({
      email:          user.email,
      password:       user.password,
      email_confirm:  true,        // Confirmar email automáticamente
      user_metadata:  user.metadata,
    });

    if (error) {
      console.error(`   ❌ Error creando ${user.email}:`, error.message);
      continue;
    }

    const uid = data.user!.id;
    console.log(`   ✅ Creado con ID: ${uid}`);
    created[user.role] = uid;
  }

  // ─── Actualizar seed.sql con los UUIDs reales ────────────────────────────────
  const seedPath = path.join(process.cwd(), "supabase", "seed.sql");
  if (fs.existsSync(seedPath) && created.turista && created.proveedor) {
    let seed = fs.readFileSync(seedPath, "utf-8");
    seed = seed.replace(
      /v_turista_id   uuid := '[^']+'/,
      `v_turista_id   uuid := '${created.turista}'`
    );
    seed = seed.replace(
      /v_proveedor_id uuid := '[^']+'/,
      `v_proveedor_id uuid := '${created.proveedor}'`
    );
    fs.writeFileSync(seedPath, seed);
    console.log("\n📝 seed.sql actualizado con los UUIDs reales.");
  }

  console.log("\n─────────────────────────────────────────────────────────────");
  console.log("✅ Usuarios de prueba listos:\n");
  console.log("  👤 TURISTA");
  console.log("     Email:    turista@routa.test");
  console.log("     Password: Routa2026!turista");
  console.log(`     UUID:     ${created.turista ?? "error"}\n`);
  console.log("  🏢 PROVEEDOR");
  console.log("     Email:    proveedor@routa.test");
  console.log("     Password: Routa2026!proveedor");
  console.log(`     UUID:     ${created.proveedor ?? "error"}\n`);
  console.log("─────────────────────────────────────────────────────────────");
  console.log("📌 Próximo paso: ejecutar supabase/seed.sql en el SQL Editor");
  console.log("   (el archivo ya fue actualizado con los UUIDs correctos)");
}

main().catch(console.error);
