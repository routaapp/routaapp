# Base de datos Routa — Supabase

## Estructura

```
supabase/
├── schema.sql              # Schema completo (referencia — NO ejecutar en prod, usa migrations)
├── seed.sql                # Datos de prueba (ejecutar después del schema)
└── migrations/
    ├── 20260414000000_initial_schema.sql         # Schema inicial completo
    └── 20260417000001_add_spots_taken_function.sql  # Función increment_spots_taken
```

## Cómo funciona el versionado

Las migraciones en `supabase/migrations/` son **acumulativas y ordenadas por timestamp**.

- **Nunca editar** una migración ya aplicada — crear una nueva
- El naming es `YYYYMMDDHHMMSS_descripcion.sql`
- El GitHub Action `deploy-db.yml` las aplica automáticamente en push a `main`

## Flujo de trabajo

### Crear una nueva migración

```bash
# Crear archivo con timestamp del día
touch supabase/migrations/$(date +%Y%m%d%H%M%S)_descripcion.sql

# Editar el archivo con el SQL
# Hacer commit y push → se aplica automáticamente en Supabase
```

### Aplicar migraciones manualmente (desarrollo)

```bash
# Instalar Supabase CLI
npm install -g supabase

# Autenticarse
supabase login

# Linkear al proyecto
supabase link --project-ref lcmpmzlsjaaekdtnmqhd

# Aplicar migraciones pendientes
supabase db push
```

### Setup inicial (primera vez)

1. Ejecutar `schema.sql` en Supabase Dashboard → SQL Editor
2. Correr `npx tsx scripts/create-test-users.ts` para crear usuarios de prueba
3. Ejecutar `seed.sql` en el SQL Editor (el script actualiza los UUIDs automáticamente)

## GitHub Actions — Secrets necesarios

En GitHub → Settings → Secrets → Actions, agregar:

| Secret | Descripción | Dónde obtenerlo |
|--------|-------------|-----------------|
| `SUPABASE_ACCESS_TOKEN` | PAT de Supabase | supabase.com → Account → Access Tokens |
| `SUPABASE_PROJECT_ID` | ID del proyecto | `lcmpmzlsjaaekdtnmqhd` |
| `SUPABASE_DB_PASSWORD` | Password de la DB | Supabase → Settings → Database |

## Proyecto

- **URL**: `https://lcmpmzlsjaaekdtnmqhd.supabase.co`
- **Project ID**: `lcmpmzlsjaaekdtnmqhd`
- **Region**: (verificar en dashboard)
