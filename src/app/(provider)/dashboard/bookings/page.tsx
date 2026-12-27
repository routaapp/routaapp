import { createClient } from "@/lib/supabase/server";

const STATUS_STYLES: Record<string, { label: string; bg: string; color: string }> = {
  confirmed: { label: "Confirmada", bg: "var(--ok-bg)", color: "var(--ok)" },
  pending:   { label: "Pendiente",  bg: "var(--aviso-bg)", color: "var(--aviso)" },
  completed: { label: "Completada", bg: "var(--gris-bg)", color: "var(--texto-2)" },
  cancelled: { label: "Cancelada",  bg: "var(--error-bg)", color: "var(--error)" },
};

export default async function DashboardBookingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Obtener proveedor
  const { data: provider } = await (supabase as any)
    .from("providers")
    .select("id")
    .eq("user_id", user!.id)
    .single();

  let bookings: any[] = [];
  if (provider) {
    const { data } = await (supabase as any)
      .from("bookings")
      .select("id, status, total_amount, participants, traveler_id, created_at, experiences(title), departures(departure_date, departure_time)")
      .eq("provider_id", provider.id)
      .order("created_at", { ascending: false });
    bookings = data ?? [];
  }

  const totalRevenue = bookings
    .filter((b) => b.status !== "cancelled")
    .reduce((sum, b) => sum + Number(b.total_amount), 0);

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reservas</h1>
          <p className="text-gray-400 text-sm mt-0.5">{bookings.length} reservas en total</p>
        </div>
      </div>

      {/* Resumen rapido */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total",        value: bookings.length,                                             color: "var(--verde-texto)" },
          { label: "Confirmadas",  value: bookings.filter(b => b.status === "confirmed").length,        color: "var(--ok)" },
          { label: "Pendientes",   value: bookings.filter(b => b.status === "pending").length,          color: "var(--aviso)" },
          { label: "Ingresos brutos", value: `$${totalRevenue.toFixed(0)}`,                            color: "var(--verde-texto)" },
        ].map(item => (
          <div key={item.label} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm text-center">
            <p className="text-xs text-gray-400 mb-1">{item.label}</p>
            <p className="text-2xl font-bold" style={{ color: item.color }}>{item.value}</p>
          </div>
        ))}
      </div>

      {bookings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm py-16 text-center">
          <p className="text-4xl mb-4">📅</p>
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Sin reservas todavía</h2>
          <p className="text-gray-400 text-sm">Cuando alguien reserve una de tus experiencias aparecerá aquí.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 font-medium border-b border-gray-100">
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Experiencia</th>
                  <th className="px-6 py-4">Turista</th>
                  <th className="px-6 py-4">Fecha</th>
                  <th className="px-6 py-4">Personas</th>
                  <th className="px-6 py-4">Total</th>
                  <th className="px-6 py-4">Estado</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(b => {
                  const s = STATUS_STYLES[b.status] ?? STATUS_STYLES.pending;
                  return (
                    <tr key={b.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50">
                      <td className="px-6 py-4 text-xs text-gray-400 font-mono">#{b.id.slice(-6).toUpperCase()}</td>
                      <td className="px-6 py-4 font-medium text-gray-900">{b.experiences?.title ?? "—"}</td>
                      <td className="px-6 py-4 text-gray-700 font-mono text-xs">#{b.traveler_id.slice(-6).toUpperCase()}</td>
                      <td className="px-6 py-4 text-gray-500">{b.departures?.departure_date ?? "—"}</td>
                      <td className="px-6 py-4 text-gray-500">{b.participants}</td>
                      <td className="px-6 py-4 font-semibold text-gray-900">${Number(b.total_amount).toFixed(0)}</td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: s.bg, color: s.color }}>
                          {s.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
