import { notFound } from "next/navigation";
import { MOCK } from "@/lib/mock/flag";
import { Panel, Data, Button } from "@/components/ui/Draft";

export default function Verification() {
  if (!MOCK) notFound(); // borrador: no existe fuera de la simulación
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">Verificación</h1>
      <Panel><Data items={[["Estado", "Pendiente de documentos"], ["Sin verificar", "No puedes recibir pagos"]]} /></Panel>
      {["Foto de tu cédula", "Selfie con la cédula"].map((doc) => (
        <Panel key={doc} title={doc}>
          <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center text-sm text-gray-400">Subir archivo</div>
        </Panel>
      ))}
      <Button>Enviar a revisión</Button>
    </div>
  );
}
