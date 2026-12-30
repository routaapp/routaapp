import { notFound } from "next/navigation";
import { MOCK } from "@/lib/mock/flag";
import { Panel, Data, Button } from "@/components/ui/Draft";
import { db } from "@/lib/mock/db";

export default async function DepartureDetail({ params }: { params: Promise<{ id: string }> }) {
  if (!MOCK) notFound(); // borrador: no existe fuera de la simulación
  const { id } = await params;
  const d = db.departures.find((x) => x.id === id) ?? db.departures[0];
  const exp = db.experiences.find((x) => x.id === d.experience_id)!;
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">{exp.title}</h1>
      <Panel title="Salida">
        <Data items={[["Fecha", d.departure_date], ["Hora", d.departure_time.slice(0, 5)], ["Ocupados", `${d.spots_taken} de ${d.capacity}`], ["Mínimo", "4 personas"]]} />
      </Panel>
      <Panel title="Quiénes van">
        <Data items={[["Ana Turista", "2 personas · pagado"], ["Carlos R.", "3 personas · pagado"], ["Cupos externos", "2 personas"]]} />
      </Panel>
      <div className="flex gap-3 flex-wrap">
        <Button>Confirmar salida</Button>
        <Button secondary>Agregar cupos externos</Button>
        <Button secondary>Cancelar salida</Button>
      </div>
    </div>
  );
}
