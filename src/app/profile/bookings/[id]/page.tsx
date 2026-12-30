import Draft, { Panel, Data, Button } from "@/components/ui/Draft";
import { db } from "@/lib/mock/db";

export default async function BookingDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const b = db.bookings.find((x) => x.id === id) ?? db.bookings[0];
  const exp = db.experiences.find((x) => x.id === b.experience_id)!;
  const dep = db.departures.find((x) => x.id === b.departure_id)!;
  return (
    <Draft title={exp.title} subtitle={`Reserva ${b.id.toUpperCase()}`}>
      <Panel title="Tu salida">
        <Data items={[
          ["Fecha", dep.departure_date], ["Hora", dep.departure_time.slice(0, 5)], ["Lugar", exp.location],
          ["Personas", b.participants], ["Total", `$${b.total_amount} USD`],
          ["Estado", b.status === "confirmed" ? "Confirmada" : "Esperando mínimo"],
        ]} />
      </Panel>
      <Panel title="Punto de encuentro">
        <p className="text-sm text-gray-600">Llega 15 minutos antes. El guía tendrá una camiseta de Routa.</p>
      </Panel>
      <div className="flex gap-3 flex-wrap">
        <Button>Contactar a la agencia</Button>
        <Button secondary>Cancelar reserva</Button>
        <Button secondary href="/reviews/new">Dejar reseña</Button>
      </div>
    </Draft>
  );
}
