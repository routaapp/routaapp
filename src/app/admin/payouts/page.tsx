import { Panel, Data, Button } from "@/components/ui/Draft";
import { db } from "@/lib/mock/db";

export default function Payouts() {
  return (
    <>
      <h1 className="text-2xl font-bold text-gray-900">Pagos a proveedores</h1>
      {db.providers.map((p) => {
        const rows = db.bookings.filter((b) => b.provider_id === p.id && ["confirmed", "completed"].includes(b.status));
        const owed = rows.reduce((sum, b) => sum + b.provider_amount, 0);
        return (
          <Panel key={p.id} title={p.business_name}>
            <Data items={[["Reservas", rows.length], ["Por pagar", `$${owed.toFixed(2)} USD`]]} />
            <div className="mt-3"><Button>Marcar como pagado</Button></div>
          </Panel>
        );
      })}
    </>
  );
}
