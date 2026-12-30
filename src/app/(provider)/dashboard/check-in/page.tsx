import Link from "next/link";
import { notFound } from "next/navigation";
import { MOCK } from "@/lib/mock/flag";
import { Panel, Data } from "@/components/ui/Draft";
import { db } from "@/lib/mock/db";
import { ticketCode } from "@/lib/ticket";

const RESULTS: Record<string, [boolean, string]> = {
  confirmed: [true, "Ticket válido"],
  completed: [false, "Este ticket ya se usó"],
  pending: [false, "La salida todavía no está confirmada"],
  cancelled: [false, "Reserva cancelada: no puede subir"],
};

export default async function CheckIn({ searchParams }: { searchParams: Promise<{ code?: string; llego?: string }> }) {
  if (!MOCK) notFound(); // borrador: no existe fuera de la simulación
  const { code = "", llego } = await searchParams;
  const typed = code.trim().replace(/^#/, "").toUpperCase();
  const booking = db.bookings.find((b) => ticketCode(b.id) === typed);
  const exp = booking && db.experiences.find((x) => x.id === booking.experience_id);
  const dep = booking && db.departures.find((d) => d.id === booking.departure_id);
  const [ok, message] = booking
    ? llego && booking.status === "confirmed" ? [true, "Llegada registrada"] : RESULTS[booking.status]
    : [false, "No existe ningún ticket con ese código"];
  const color = ok ? "#3DAA7A" : "#E8694A";

  return (
    <div className="max-w-xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Validar ticket</h1>
        <p className="text-sm text-gray-500 mt-1">Pide al turista su ticket y escribe el código.</p>
      </div>
      <Panel>
        <form className="flex gap-2">
          <input name="code" required defaultValue={typed} key={typed} aria-label="Código del ticket" placeholder="ROT-20260420-001" autoComplete="off" className="flex-1 min-w-0 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-mono uppercase focus:outline-none focus:ring-1 focus:ring-green-400" />
          <button className="px-5 py-2.5 rounded-xl text-white text-sm font-semibold" style={{ backgroundColor: "#3DAA7A" }}>Verificar</button>
        </form>
      </Panel>

      {typed && (
        <section className="rounded-2xl p-5 border-2" style={{ borderColor: color, backgroundColor: `${color}14` }}>
          <p className="font-bold text-lg mb-3" style={{ color }}>{ok ? "✓" : "✗"} {message}</p>
          {booking && exp && dep && (
            <>
              <Data items={[
                ["Turista", booking.traveler_id === "user-turista" ? "Ana Turista" : "Turista de ejemplo"],
                ["Experiencia", exp.title],
                ["Fecha", dep.departure_date],
                ["Hora", dep.departure_time.slice(0, 5)],
                ["Personas", booking.participants],
              ]} />
              {booking.status === "confirmed" && !llego && (
                <Link href={`/dashboard/check-in?code=${typed}&llego=1`} className="mt-4 block text-center py-3 rounded-xl text-white font-semibold text-sm" style={{ backgroundColor: "#3DAA7A" }}>
                  Marcar que llegó
                </Link>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}
