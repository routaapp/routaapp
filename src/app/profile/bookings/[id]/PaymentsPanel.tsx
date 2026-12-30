import { Panel } from "@/components/ui/Draft";
import { dueIn, money, shortDate, type paymentState } from "@/lib/mock/payments";

export default function PaymentsPanel({ total, state }: { total: number; state: ReturnType<typeof paymentState> }) {
  const { plan, paid, rest } = state;
  return (
    <Panel title="Tus pagos">
      <div className="h-2.5 rounded-full bg-gray-100 overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${((total - rest) / total) * 100}%`, backgroundColor: "#3DAA7A" }} />
      </div>
      <p className="mt-2 text-sm text-gray-500">Llevas <strong className="text-gray-900">{money(Math.round((total - rest) * 100) / 100)}</strong> de {money(total)} USD</p>
      <ol className="mt-4 space-y-2 text-sm">
        {plan.map((p, i) => {
          const done = i < paid;
          const next = i === paid;
          return (
            <li key={p.date} className="flex items-center gap-3 rounded-xl border-2 p-3" style={{ borderColor: next ? "#FACC15" : "transparent", backgroundColor: next ? "#FACC1522" : done ? "#3DAA7A14" : "#F9FAFB" }}>
              <span aria-hidden="true" className="flex w-7 h-7 shrink-0 items-center justify-center rounded-full text-xs font-bold" style={{ backgroundColor: done ? "#3DAA7A" : next ? "#FACC15" : "#E5E7EB", color: done ? "#fff" : "#422006" }}>{done ? "✓" : i + 1}</span>
              <span className="flex-1">
                <span className="block font-semibold text-gray-900">{shortDate(p.date)}</span>
                <span className="block text-xs text-gray-500">{done ? "Pagado" : next ? `Próximo pago · ${dueIn(p.date)}` : "Pendiente"}</span>
              </span>
              <span className="font-semibold text-gray-900">{money(p.amount)}</span>
            </li>
          );
        })}
      </ol>
    </Panel>
  );
}
