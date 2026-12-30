import { Panel, Data } from "@/components/ui/Draft";
import { db } from "@/lib/mock/db";

export default function AdminBookings() {
  return (
    <>
      <h1 className="text-2xl font-bold text-gray-900">Reservas</h1>
      <Panel>
        <Data items={db.bookings.map((b) => [
          `${b.id.toUpperCase()} · ${db.experiences.find((e) => e.id === b.experience_id)?.title}`,
          `$${b.total_amount} · ${b.status}`,
        ])} />
      </Panel>
    </>
  );
}
