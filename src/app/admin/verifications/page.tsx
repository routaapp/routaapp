import { Panel, Button } from "@/components/ui/Draft";
import { db } from "@/lib/mock/db";

export default function Verifications() {
  return (
    <>
      <h1 className="text-2xl font-bold text-gray-900">Verificaciones pendientes</h1>
      {db.providers.filter((p) => !p.is_verified).map((p) => (
        <Panel key={p.id} title={p.business_name}>
          <p className="text-sm text-gray-500 mb-3">{p.city} · cédula y selfie recibidas</p>
          <div className="flex gap-3"><Button>Aprobar</Button><Button secondary>Rechazar con motivo</Button></div>
        </Panel>
      ))}
    </>
  );
}
