import { Panel, Button } from "@/components/ui/Draft";
import { db } from "@/lib/mock/db";

export default function Providers() {
  return (
    <>
      <h1 className="text-2xl font-bold text-gray-900">Proveedores</h1>
      {db.providers.map((p) => (
        <Panel key={p.id}>
          <div className="flex justify-between items-center gap-3">
            <div>
              <p className="font-semibold text-gray-900 text-sm">{p.business_name}</p>
              <p className="text-xs text-gray-500">{p.city} · {p.is_verified ? "Verificado" : "Sin verificar"}</p>
            </div>
            <Button secondary>Suspender</Button>
          </div>
        </Panel>
      ))}
    </>
  );
}
