import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function DashboardEarningsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Get provider
  const { data: provider } = await (supabase as any)
    .from("providers")
    .select("id, stripe_account_id")
    .eq("user_id", user.id)
    .single();

  if (!provider) redirect("/provider/register");

  // Get all confirmed/completed bookings
  const { data: bookings } = await (supabase as any)
    .from("bookings")
    .select("created_at, total_amount, platform_fee, provider_amount, status")
    .eq("provider_id", provider.id)
    .in("status", ["confirmed", "completed"])
    .order("created_at", { ascending: true });

  const rows = bookings ?? [];

  // Group by month
  const monthMap: Record<string, { gross: number; net: number; bookings: number }> = {};
  for (const b of rows) {
    const date = new Date(b.created_at);
    const key = date.toLocaleDateString("es-ES", { month: "short", year: "numeric" });
    if (!monthMap[key]) monthMap[key] = { gross: 0, net: 0, bookings: 0 };
    monthMap[key].gross += b.total_amount;
    monthMap[key].net += b.provider_amount;
    monthMap[key].bookings += 1;
  }

  const monthly = Object.entries(monthMap).map(([month, v]) => ({ month, ...v }));
  const totalNet = monthly.reduce((sum, m) => sum + m.net, 0);
  const totalGross = monthly.reduce((sum, m) => sum + m.gross, 0);
  const thisMonth = monthly[monthly.length - 1] ?? { month: "—", gross: 0, net: 0, bookings: 0 };

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Ganancias</h1>
        <p className="text-gray-400 text-sm mt-0.5">Tus ingresos después de la comisión del 15% de Routa</p>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {[
          { label: "Ingresos totales (neto)", value: `$${totalNet.toFixed(2)}`, note: "Desde el inicio", color: "var(--verde-texto)" },
          { label: "Este mes (neto)", value: `$${thisMonth.net.toFixed(2)}`, note: `${thisMonth.bookings} reservas`, color: "#3DAA7A" },
          { label: "Volumen bruto total", value: `$${totalGross.toFixed(2)}`, note: "Antes de comisión", color: "#E8694A" },
        ].map(item => (
          <div key={item.label} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <p className="text-xs text-gray-400 mb-1">{item.label}</p>
            <p className="text-3xl font-bold mb-1" style={{ color: item.color }}>{item.value}</p>
            <p className="text-xs text-gray-400">{item.note}</p>
          </div>
        ))}
      </div>

      {/* Tabla mensual */}
      {monthly.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center mb-6">
          <p className="text-gray-400">Aún no tienes reservas confirmadas.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm mb-6">
          <div className="px-6 py-4 border-b border-gray-50">
            <h2 className="font-semibold text-gray-900">Resumen por mes</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 font-medium border-b border-gray-50">
                  <th className="px-6 py-3">Mes</th>
                  <th className="px-6 py-3">Reservas</th>
                  <th className="px-6 py-3">Bruto</th>
                  <th className="px-6 py-3">Comisión (15%)</th>
                  <th className="px-6 py-3">Neto (tu ingreso)</th>
                </tr>
              </thead>
              <tbody>
                {monthly.map(m => (
                  <tr key={m.month} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50">
                    <td className="px-6 py-4 font-medium text-gray-900">{m.month}</td>
                    <td className="px-6 py-4 text-gray-500">{m.bookings}</td>
                    <td className="px-6 py-4 text-gray-600">${m.gross.toFixed(2)}</td>
                    <td className="px-6 py-4 text-gray-400">-${(m.gross * 0.15).toFixed(2)}</td>
                    <td className="px-6 py-4 font-semibold" style={{ color: m.net > 0 ? "var(--verde-texto)" : "var(--texto-4)" }}>${m.net.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagos — gestionados por Stripe */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-50">
          <h2 className="font-semibold text-gray-900">Pagos a tu cuenta</h2>
        </div>
        <div className="px-6 py-8 text-center">
          {provider.stripe_account_id ? (
            <>
              <p className="text-sm text-gray-500 mb-4">Los pagos son procesados y transferidos directamente por Stripe a tu cuenta bancaria.</p>
              <a
                href={`https://dashboard.stripe.com/`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white"
                style={{ backgroundColor: "#635BFF" }}
              >
                Ver panel de Stripe →
              </a>
            </>
          ) : (
            <>
              <p className="text-sm text-gray-500 mb-4">Conecta tu cuenta de Stripe para empezar a recibir pagos directamente.</p>
              <p className="text-xs text-gray-400">Disponible próximamente.</p>
            </>
          )}
        </div>
      </div>
    </>
  );
}
