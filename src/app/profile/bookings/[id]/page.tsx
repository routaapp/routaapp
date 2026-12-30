import Link from "next/link";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import Draft, { Panel, Button } from "@/components/ui/Draft";
import { db } from "@/lib/mock/db";
import { money, paidCookie, paymentState } from "@/lib/mock/payments";
import { departurePoints, notesCookie, pointCookie } from "@/lib/mock/point";
import MeetingPoint from "./MeetingPoint";
import PaymentsPanel from "./PaymentsPanel";
import ReviewButton from "./ReviewButton";
import MessageButton from "@/components/ui/MessageButton";
import TicketQR from "@/components/ui/TicketQR";
import { ticketCode } from "@/lib/ticket";

const STATUS = {
  confirmed: { label: "Confirmada", bg: "#3DAA7A", color: "#fff" },
  pending: { label: "Pendiente", bg: "#FACC15", color: "#422006" },
  completed: { label: "Completada", bg: "#fff", color: "#111827" },
  cancelled: { label: "Cancelada", bg: "#DC2626", color: "#fff" },
};

export default async function BookingDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  const { id } = await params;
  const { ok } = await searchParams;
  const jar = await cookies();
  // Solo las reservas propias
  const found = db.bookings.find((x) => x.id === id && x.traveler_id === "user-turista");
  if (!found) redirect("/profile?tab=reservas");
  const trip = db.departures.find((x) => x.id === found.departure_id)!.departure_date;
  const payment = found.status === "pending" ? paymentState(found.total_amount, found.created_at, trip, jar.get(paidCookie(found.id))?.value) : null;
  // Con todo pagado, la reserva pasa a confirmada
  const b = payment?.done ? { ...found, status: "confirmed" } : found;
  const exp = db.experiences.find((x) => x.id === b.experience_id)!;
  const dep = db.departures.find((x) => x.id === b.departure_id)!;
  const provider = db.providers.find((x) => x.id === exp.provider_id);
  const agency = provider?.business_name ?? "la agencia";
  const meeting = departurePoints(exp.id, jar.get(pointCookie(exp.id))?.value);
  const active = b.status === "confirmed" || b.status === "pending";
  const status = STATUS[b.status as keyof typeof STATUS];
  const date = new Date(`${dep.departure_date}T00:00:00Z`).toLocaleDateString("es-DO", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  // Al escanearlo se abre la validación del ticket, sin escribir el código
  const h = await headers();
  const checkIn = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}/dashboard/check-in?code=${ticketCode(b.id)}`;
  return (
    <Draft title={exp.title} subtitle={`${agency} · Reserva ${b.id.toUpperCase()}`} back="/profile?tab=reservas">
      {(ok === "pago" || ok === "resena") && (
        <p role="status" className="rounded-2xl p-4 text-center font-semibold" style={{ backgroundColor: "#3DAA7A1F", color: "var(--verde-texto)" }}>
          {ok === "resena" ? "⭐ ¡Reseña guardada!" : b.status === "confirmed" ? "🎉 ¡Pago recibido! Tu QR ya está activo." : "🎉 ¡Pago recibido!"}
        </p>
      )}
      <Panel title="Tu ticket">
        {b.status === "confirmed" ? (
          <div className="flex flex-col items-center gap-2 text-center">
            <TicketQR value={checkIn} code={ticketCode(b.id)} />
            <p className="font-mono font-bold text-gray-900">{ticketCode(b.id)}</p>
            <p className="text-sm text-gray-500">Muéstralo al guía al llegar.</p>
          </div>
        ) : b.status === "pending" ? (
          <div className="flex flex-col items-center gap-2 text-center">
            {/* QR borroso de adorno: el real sale al completar el pago */}
            <div className="relative flex items-center justify-center">
              <div aria-hidden="true" className="blur-[5px] opacity-60 select-none"><TicketQR value="routa-pendiente" code="pendiente" /></div>
              <div className="absolute flex w-28 h-28 items-center justify-center rounded-full bg-white shadow-lg border-4 text-4xl" style={{ borderColor: "#FACC15" }} aria-hidden="true">🔒</div>
            </div>
            <p className="font-semibold text-gray-900">Tu QR se activa cuando completes el pago</p>
            {payment && (
              <div className="mt-2 flex w-full max-w-sm flex-col gap-2">
                <Link href={`/booking/confirm?booking=${b.id}&pay=next`} className="rounded-xl py-3.5 text-sm font-semibold text-white" style={{ backgroundColor: "#E8694A" }}>
                  {payment.plan.length === 1 ? "Pagar total" : payment.plan.length - payment.paid > 1 ? "Pagar esta cuota" : "Pagar la cuota que queda"} · {money(payment.plan[payment.paid].amount)}
                </Link>
                {payment.plan.length - payment.paid > 1 && (
                  <Link href={`/booking/confirm?booking=${b.id}&pay=all`} className="rounded-xl border-2 py-3 text-sm font-semibold" style={{ borderColor: "#E8694A", color: "#E8694A" }}>
                    Pagar total · {money(payment.rest)}
                  </Link>
                )}
              </div>
            )}
          </div>
        ) : (
          <p className="text-sm text-gray-600">Este ticket ya no está activo.</p>
        )}
      </Panel>
      <Panel>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-semibold text-gray-900">Tu salida</h2>
          <span className="rounded-full border border-black/10 px-3 py-1 text-xs font-semibold" style={{ backgroundColor: status.bg, color: status.color }}>{status.label}</span>
        </div>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          {[["📅", "Fecha", date], ["🕗", "Hora", meeting.time], ["📍", "Lugar", exp.location], ["👥", "Personas", b.participants]].map(([icon, label, value]) => (
            <div key={label} className="rounded-xl p-3" style={{ backgroundColor: "#3DAA7A14" }}>
              <dt className="text-gray-500"><span aria-hidden="true">{icon}</span> {label}</dt>
              <dd className="mt-1 font-semibold text-gray-900">{value}</dd>
            </div>
          ))}
        </dl>
      </Panel>
      {b.status === "pending" && payment && <PaymentsPanel total={b.total_amount} state={payment} />}
      <MeetingPoint expId={exp.id} agency={agency} points={meeting.points} place={meeting.place} notes={jar.get(notesCookie(exp.id))?.value ?? ""} editable={active} />
      <div className="flex gap-3 flex-wrap">
        {provider?.whatsapp && (
          <a href={`https://wa.me/${String(provider.whatsapp).replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="rounded-xl px-5 py-2.5 text-sm font-semibold text-white" style={{ backgroundColor: "#25D366" }}>
            💬 WhatsApp a la agencia
          </a>
        )}
        <MessageButton />
        {(b.status === "confirmed" || b.status === "pending") && <Button secondary>Cancelar reserva</Button>}
        {b.status === "completed" && <ReviewButton bookingId={b.id} />}
      </div>
    </Draft>
  );
}
