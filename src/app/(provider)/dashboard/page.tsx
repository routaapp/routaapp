import Link from "next/link";
import { cookies } from "next/headers";
import { money, paidCookie, paymentState } from "@/lib/mock/payments";
import { createClient } from "@/lib/supabase/server";

const STATUS_STYLES: Record<string, { label: string; bg: string; color: string }> = {
  confirmed: { label: "Confirmada", bg: "var(--ok-bg)", color: "var(--ok)" },
  pending:   { label: "Pendiente", bg: "var(--aviso-bg)", color: "var(--aviso)" },
  completed: { label: "Completada", bg: "var(--gris-bg)", color: "var(--texto-2)" },
  cancelled: { label: "Cancelada",  bg: "var(--error-bg)", color: "var(--error)" },
};

export default async function ProviderDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Obtener perfil del proveedor
  const { data: provider } = await (supabase as any)
    .from("providers")
    .select("id, business_name, avg_rating, total_reviews, is_verified")
    .eq("user_id", user!.id)
    .single();

  // Si aun no tiene perfil de proveedor
  if (!provider) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-4xl mb-4">🧭</p>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Completa tu perfil de proveedor</h2>
        <p className="text-gray-400 text-sm mb-6 max-w-sm">
          Para empezar a publicar experiencias necesitas completar tu perfil.
        </p>
        <Link href="/dashboard/profile" className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold" style={{ backgroundColor: "#3DAA7A" }}>
          Completar perfil
        </Link>
      </div>
    );
  }

  // Conteo de experiencias activas
  const { count: activeExperiences } = await (supabase as any)
    .from("experiences")
    .select("*", { count: "exact", head: true })
    .eq("provider_id", provider.id)
    .eq("is_active", true);

  // Total de reservas
  const { count: totalBookings } = await (supabase as any)
    .from("bookings")
    .select("*", { count: "exact", head: true })
    .eq("provider_id", provider.id);

  // Ingresos del mes actual
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const { data: monthEarnings } = await (supabase as any)
    .from("bookings")
    .select("provider_amount")
    .eq("provider_id", provider.id)
    .in("status", ["confirmed", "completed"])
    .gte("created_at", startOfMonth);

  const monthTotal = (monthEarnings ?? []).reduce((sum: number, b: any) => sum + Number(b.provider_amount), 0);

  // Reservas recientes (ultimas 5)
  const { data: bookings } = await (supabase as any)
    .from("bookings")
    .select("id, status, total_amount, participants, traveler_id, traveler_name, created_at, experiences(title), departures(departure_date)")
    .eq("provider_id", provider.id)
    .order("created_at", { ascending: false })
    .limit(5);

  // Pago de cada reserva: pendiente = todavía le faltan cuotas
  const jar = await cookies();
  const recent = (bookings ?? []).map((b: any) => {
    const trip = b.departures?.departure_date;
    const payment = b.status === "pending" && trip
      ? paymentState(Number(b.total_amount), b.created_at, trip, jar.get(paidCookie(b.id))?.value)
      : null;
    return { ...b, payment, status: payment?.done ? "confirmed" : b.status };
  });

  // Experiencias del proveedor (ultimas 5)
  const { data: experiences } = await (supabase as any)
    .from("experiences")
    .select("id, title, base_price, is_active, times_activated")
    .eq("provider_id", provider.id)
    .order("created_at", { ascending: false })
    .limit(5);

  const stats = [
    {
      label: "Experiencias activas",
      value: String(activeExperiences ?? 0),
      icon: "🗺️",
      change: (activeExperiences ?? 0) > 0 ? "Publicadas" : "Crea tu primer tour",
    },
    {
      label: "Reservas totales",
      value: String(totalBookings ?? 0),
      icon: "📅",
      change: (totalBookings ?? 0) > 0 ? "Historial completo" : "Sin reservas aun",
    },
    {
      label: "Ingresos del mes",
      value: `$${monthTotal.toFixed(0)}`,
      icon: "💰",
      change: "Neto (85% de cada reserva)",
    },
    {
      label: "Rating promedio",
      value: provider.avg_rating ? `${provider.avg_rating} ⭐` : "—",
      icon: "🏆",
      change: provider.total_reviews > 0 ? `${provider.total_reviews} reseñas` : "Sin reseñas aun",
    },
  ];

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-5 md:mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-400 text-sm mt-0.5">Bienvenido, {provider.business_name} 👋</p>
        </div>
        <Link
          href="/dashboard/experiences/new"
          className="shrink-0 px-4 py-2.5 rounded-xl text-white text-sm font-semibold flex items-center gap-2"
          style={{ backgroundColor: "#3DAA7A" }}
        >
          <span>+</span> <span>Nueva<span className="hidden md:inline"> experiencia</span></span>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-5 md:mb-8">
        {stats.map(stat => (
          <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 p-3.5 md:p-5 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-gray-400 font-medium">{stat.label}</p>
              <span className="hidden md:inline text-xl">{stat.icon}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-xs mt-1" style={{ color: "#3DAA7A" }}>{stat.change}</p>
          </div>
        ))}
      </div>

      {/* Reservas recientes */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm mb-6">
        <div className="flex items-center justify-between px-4 md:px-6 py-4 border-b border-gray-50">
          <h2 className="font-semibold text-gray-900">Reservas recientes</h2>
          <Link href="/dashboard/bookings" className="text-xs font-medium" style={{ color: "#3DAA7A" }}>Ver todas</Link>
        </div>
        {recent.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-3xl mb-3">📅</p>
            <p className="text-gray-400 text-sm">No hay reservas todavía.</p>
            <p className="text-gray-300 text-xs mt-1">Cuando alguien reserve aparecerá aquí.</p>
          </div>
        ) : (
          <>
          <ul className="lg:hidden divide-y divide-gray-50">
            {recent.map((b: any) => {
              const partial = b.payment && !b.payment.done;
              const paid = Math.round((partial ? Number(b.total_amount) - b.payment.rest : Number(b.total_amount)) * 100) / 100;
              const s = STATUS_STYLES[b.status] ?? STATUS_STYLES.pending;
              const mark = b.status === "pending" ? "!" : b.status === "cancelled" ? "✕" : "✓";
              const meaning = partial
                ? `${paid > 0 ? "Pago parcial" : "Pago pendiente"} · resta ${money(b.payment.rest)}`
                : s.label;
              return (
                <li key={b.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-medium text-sm text-gray-800">{b.experiences?.title ?? "—"}</p>
                    <p className="truncate text-xs text-gray-400">{b.traveler_name ?? "—"} · {b.participants} pers.</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-semibold text-sm text-gray-900">{money(paid)}</p>
                    {partial && <p className="text-xs font-medium" style={{ color: "var(--aviso)" }}>Debe {money(b.payment.rest)}</p>}
                  </div>
                  <span tabIndex={0} aria-label={meaning} className="group relative shrink-0 p-1 cursor-pointer outline-none">
                    <span aria-hidden className="flex items-center justify-center w-6 h-6 rounded-full border text-xs font-bold" style={{ backgroundColor: s.bg, color: s.color, borderColor: s.color }}>
                      {mark}
                    </span>
                    <span role="tooltip" className="hidden group-hover:block group-focus:block absolute right-full top-1/2 -translate-y-1/2 mr-1 z-10 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium shadow-md border" style={{ backgroundColor: s.bg, color: s.color, borderColor: s.color }}>
                      {meaning}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 font-medium border-b border-gray-50">
                  <th className="px-6 py-3">Experiencia</th>
                  <th className="px-6 py-3">Turista</th>
                  <th className="px-6 py-3">Fecha</th>
                  <th className="px-6 py-3">Personas</th>
                  <th className="px-6 py-3">Total</th>
                  <th className="px-6 py-3">Pago</th>
                  <th className="px-6 py-3">Estado</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((b: any) => {
                  const s = STATUS_STYLES[b.status] ?? STATUS_STYLES.pending;
                  return (
                    <tr key={b.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50">
                      <td className="px-6 py-4 font-medium text-gray-800">{b.experiences?.title ?? "—"}</td>
                      <td className="px-6 py-4 text-gray-500 font-mono text-xs">#{b.traveler_id.slice(-6).toUpperCase()}</td>
                      <td className="px-6 py-4 text-gray-500">{b.departures?.departure_date ?? "—"}</td>
                      <td className="px-6 py-4 text-gray-500">{b.participants}</td>
                      <td className="px-6 py-4 font-semibold text-gray-900">${Number(b.total_amount).toFixed(0)}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {b.status === "cancelled" ? (
                          <span className="text-gray-400">—</span>
                        ) : b.payment && !b.payment.done ? (
                          <>
                            <p className="font-medium" style={{ color: "var(--aviso)" }}>
                              {b.payment.plan.length > 1 ? `Parcial · ${b.payment.paid} de ${b.payment.plan.length} cuotas` : "Sin pagar"}
                            </p>
                            <p className="text-xs text-gray-400">
                              Pagó {money(Math.round((Number(b.total_amount) - b.payment.rest) * 100) / 100)} · Resta {money(b.payment.rest)}
                            </p>
                          </>
                        ) : (
                          <p className="font-medium" style={{ color: "var(--ok)" }}>Completo</p>
                        )}
                      </td>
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
          </>
        )}
      </div>

      {/* Mis experiencias */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between px-4 md:px-6 py-4 border-b border-gray-50">
          <h2 className="font-semibold text-gray-900">Mis experiencias</h2>
          <Link href="/dashboard/experiences" className="text-xs font-medium" style={{ color: "#3DAA7A" }}>Gestionar</Link>
        </div>
        {(experiences ?? []).length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-3xl mb-3">🗺️</p>
            <p className="text-gray-400 text-sm">No has creado ninguna experiencia.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {(experiences ?? []).map((exp: any) => (
              <div key={exp.id} className="flex items-center justify-between gap-3 px-4 md:px-6 py-4 hover:bg-gray-50/50">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="shrink-0 w-10 h-10 rounded-xl hidden md:flex items-center justify-center text-lg" style={{ backgroundColor: "#6FCFAB20" }}>
                    🗺️
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900 text-sm">{exp.title}</p>
                    <p className="text-xs text-gray-400">${exp.base_price}/persona · {exp.times_activated ?? 0} salidas</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className="text-xs px-2.5 py-1 rounded-full font-medium"
                    style={exp.is_active
                      ? { backgroundColor: "var(--ok-bg)", color: "var(--ok)" }
                      : { backgroundColor: "var(--gris-bg)", color: "var(--texto-3)" }
                    }
                  >
                    {exp.is_active ? "Activa" : "Borrador"}
                  </span>
                  <Link href={`/dashboard/experiences/${exp.id}/edit`} className="text-xs text-gray-400 hover:text-gray-700">
                    Editar
                  </Link>
                </div>
              </div>
            ))}
            <div className="px-4 md:px-6 py-4">
              <Link href="/dashboard/experiences/new" className="flex items-center gap-2 text-sm font-medium" style={{ color: "#3DAA7A" }}>
                <span className="text-lg">+</span> Agregar nueva experiencia
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
