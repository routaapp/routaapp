import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardExperiencesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Obtener proveedor
  const { data: provider } = await (supabase as any)
    .from("providers")
    .select("id")
    .eq("user_id", user!.id)
    .single();

  if (!provider) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-400 text-sm">Perfil de proveedor no encontrado.</p>
        <Link href="/dashboard/profile" className="mt-4 inline-block text-sm font-semibold underline" style={{ color: "#3DAA7A" }}>
          Configurar perfil
        </Link>
      </div>
    );
  }

  // Obtener experiencias del proveedor
  const { data: experiences } = await (supabase as any)
    .from("experiences")
    .select("id, title, location, base_price, is_active, times_activated, category, created_at")
    .eq("provider_id", provider.id)
    .order("created_at", { ascending: false });

  // Obtener conteo de salidas activas por experiencia
  const { data: departures } = await (supabase as any)
    .from("departures")
    .select("experience_id, status")
    .eq("provider_id", provider.id)
    .eq("status", "active");

  // Obtener conteo de reservas por experiencia
  const { data: bookings } = await (supabase as any)
    .from("bookings")
    .select("experience_id")
    .eq("provider_id", provider.id);

  // Calcular conteos localmente
  const departuresByExp: Record<string, number> = {};
  (departures ?? []).forEach((d: any) => {
    departuresByExp[d.experience_id] = (departuresByExp[d.experience_id] ?? 0) + 1;
  });

  const bookingsByExp: Record<string, number> = {};
  (bookings ?? []).forEach((b: any) => {
    bookingsByExp[b.experience_id] = (bookingsByExp[b.experience_id] ?? 0) + 1;
  });

  const expList = experiences ?? [];

  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-5 md:mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mis experiencias</h1>
          <p className="text-gray-400 text-sm mt-0.5">
            {expList.length} plantilla{expList.length !== 1 ? "s" : ""} de tour &mdash; programa salidas en{" "}
            <Link href="/dashboard/departures" className="underline" style={{ color: "#3DAA7A" }}>
              Salidas
            </Link>
          </p>
        </div>
        <Link
          href="/dashboard/experiences/new"
          className="px-4 py-2.5 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2"
          style={{ backgroundColor: "#3DAA7A" }}
        >
          <span>+</span> Nuevo tour
        </Link>
      </div>

      {/* Banner info */}
      <div className="rounded-2xl p-4 mb-6 flex gap-3 items-start"
        style={{ backgroundColor: "#E8694A0D", border: "1px solid #E8694A25" }}>
        <span className="hidden md:inline text-lg flex-shrink-0">&#128506;</span>
        <p className="text-sm text-gray-600">
          <strong>Aqui gestionas tus plantillas de tour</strong> &mdash; titulo, descripcion, precio base y fotos.
          Para programar fechas especificas, ve a{" "}
          <Link href="/dashboard/departures" className="font-semibold underline" style={{ color: "#E8694A" }}>
            Salidas
          </Link>
          . No tienes que recrear el tour cada vez.
        </p>
      </div>

      {expList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm py-16 text-center">
          <p className="text-4xl mb-4">🗺️</p>
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Crea tu primera experiencia</h2>
          <p className="text-gray-400 text-sm mb-6 max-w-sm mx-auto">
            Describe qué ofreces, define el precio y publícalo para que los turistas puedan reservar.
          </p>
          <Link href="/dashboard/experiences/new" className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold" style={{ backgroundColor: "#3DAA7A" }}>
            Crear primera experiencia
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <ul className="md:hidden divide-y divide-gray-50">
            {expList.map((exp: any) => {
              const depCount = departuresByExp[exp.id] ?? 0;
              const bookCount = bookingsByExp[exp.id] ?? 0;
              return (
                <li key={exp.id} className="px-4 py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 font-medium text-sm text-gray-900">{exp.title}</p>
                    <span className="shrink-0 text-xs px-2.5 py-1 rounded-full font-medium"
                      style={exp.is_active
                        ? { backgroundColor: "var(--ok-bg)", color: "var(--ok)" }
                        : { backgroundColor: "var(--gris-bg)", color: "var(--texto-3)" }
                      }>
                      {exp.is_active ? "Activa" : "Borrador"}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">{exp.location}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    <span className="font-semibold text-gray-900">${Number(exp.base_price).toFixed(0)}</span>/persona
                    {" · "}{depCount > 0 ? `${depCount} salida${depCount !== 1 ? "s" : ""} activa${depCount !== 1 ? "s" : ""}` : "Sin salidas"}
                    {" · "}{bookCount} reserva{bookCount !== 1 ? "s" : ""}
                    {exp.times_activated > 0 ? ` · ${exp.times_activated} realizadas` : ""}
                  </p>
                  <div className="flex items-center gap-6 mt-1 text-sm font-medium">
                    <Link href={`/dashboard/experiences/${exp.id}/edit`} className="py-1.5 text-gray-500">Editar</Link>
                    <Link href="/dashboard/departures" className="py-1.5" style={{ color: "#3DAA7A" }}>+ Salida</Link>
                    <Link href={`/experiences/${exp.id}`} className="py-1.5 text-gray-400">Ver</Link>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 font-medium border-b border-gray-100">
                  <th className="px-6 py-4">Tour</th>
                  <th className="px-6 py-4">Precio base</th>
                  <th className="px-6 py-4">Salidas activas</th>
                  <th className="px-6 py-4">Total realizadas</th>
                  <th className="px-6 py-4">Reservas</th>
                  <th className="px-6 py-4">Estado</th>
                  <th className="px-6 py-4">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {expList.map((exp: any) => {
                  const depCount = departuresByExp[exp.id] ?? 0;
                  const bookCount = bookingsByExp[exp.id] ?? 0;
                  return (
                    <tr key={exp.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                            style={{ backgroundColor: "#6FCFAB20" }}>
                            🗺️
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{exp.title}</p>
                            <p className="text-xs text-gray-400">&#128205; {exp.location}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-900">${Number(exp.base_price).toFixed(0)}</p>
                        <p className="text-xs text-gray-400">USD/persona</p>
                      </td>
                      <td className="px-6 py-4">
                        {depCount > 0 ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full"
                            style={{ backgroundColor: "var(--ok-bg)", color: "var(--ok)" }}>
                            &#128197; {depCount} activa{depCount !== 1 ? "s" : ""}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">Sin salidas</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-600 text-sm">
                        {exp.times_activated > 0 ? `${exp.times_activated}x` : "—"}
                      </td>
                      <td className="px-6 py-4 text-gray-600">{bookCount}</td>
                      <td className="px-6 py-4">
                        <span className="text-xs px-2.5 py-1 rounded-full font-medium"
                          style={exp.is_active
                            ? { backgroundColor: "var(--ok-bg)", color: "var(--ok)" }
                            : { backgroundColor: "var(--gris-bg)", color: "var(--texto-3)" }
                          }>
                          {exp.is_active ? "Activa" : "Borrador"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3 flex-wrap">
                          <Link href={`/dashboard/experiences/${exp.id}/edit`}
                            className="text-xs font-medium text-gray-500 hover:text-gray-800">
                            Editar
                          </Link>
                          <Link href="/dashboard/departures"
                            className="text-xs font-medium" style={{ color: "#3DAA7A" }}>
                            + Salida
                          </Link>
                          <Link href={`/experiences/${exp.id}`}
                            className="text-xs font-medium text-gray-400 hover:text-gray-600">
                            Ver
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-4 border-t border-gray-50">
            <Link href="/dashboard/experiences/new"
              className="flex items-center gap-2 text-sm font-medium" style={{ color: "#3DAA7A" }}>
              <span className="text-lg">+</span> Crear nuevo tour
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
