"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/ui/Navbar";
import { createClient } from "@/lib/supabase/client";
import { MOCK_EXPERIENCES, EXTRA_POINTS, hasDeparture } from "@/lib/mock-experiences";
import { partialPlan, SERVICE_FEE as FEE } from "@/lib/payment-plan";
import { ticketCode } from "@/lib/ticket";
import { db } from "@/lib/mock/db";
import { MOCK } from "@/lib/mock/flag";
import { paidCookie, paymentState } from "@/lib/mock/payments";
import { savePoint } from "@/lib/mock/point";
import { cardBrand, cvcError, cvcLength, digits, expiryError, formatExpiry, formatNumber, numberError } from "@/lib/card";

const money = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
const todayRD = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Santo_Domingo" });
const format = (date: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("es-DO", { ...opts, timeZone: "UTC" });

export default function BookingConfirmPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [logged, setLogged] = useState(false);
  const [loading, setLoading] = useState(false);
  const [point, setPoint] = useState("");
  const [notes, setNotes] = useState("");
  const [saved, setSaved] = useState(false);
  const [plan, setPlan] = useState<"full" | "partial">("full");
  const [accepted, setAccepted] = useState(false);
  const [detail, setDetail] = useState(false); // en celular el resumen va corto
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "" });
  const [touched, setTouched] = useState({ number: false, expiry: false, cvc: false });
  const [booking, setBooking] = useState({ exp: "mock-1", date: "", people: 2, fromLink: false });

  // Pago de lo que falta de una reserva que ya existe (solo en la simulación)
  const [due, setDue] = useState<{ id: string; total: number; amount: number; paidAfter: number; before: number; left: number; next?: string; lastDate?: string } | null>(null);

  // Lo elegido en el detalle llega por la URL; sin fecha, un ejemplo a 90 días
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const example = new Date(Date.parse(`${todayRD()}T12:00:00Z`) + 90 * 86400000).toISOString().slice(0, 10);
    const date = q.get("date") ?? "";
    const b = MOCK ? db.bookings.find((x) => x.id === q.get("booking") && x.status === "pending" && x.traveler_id === "user-turista") : undefined;
    // Un enlace cambiado a mano no debe terminar en una compra nueva
    if (q.has("booking") && !b) return router.replace("/profile?tab=reservas");
    if (b) {
      const trip: string = db.departures.find((x) => x.id === b.departure_id)!.departure_date;
      const cookie = document.cookie.match(new RegExp(`${paidCookie(b.id)}=(\\d+)`))?.[1];
      const s = paymentState(b.total_amount, b.created_at, trip, cookie);
      if (s.done) return router.replace(`/profile/bookings/${b.id}`);
      const all = q.get("pay") === "all";
      setDue({ id: b.id, total: b.total_amount, amount: all ? s.rest : s.plan[s.paid].amount, paidAfter: all ? s.plan.length : s.paid + 1, left: all ? 0 : Math.round((s.rest - s.plan[s.paid].amount) * 100) / 100, next: all ? undefined : s.plan[s.paid + 1]?.date, before: Math.round((b.total_amount - s.rest) * 100) / 100, lastDate: all ? undefined : s.plan[s.plan.length - 1].date });
      setBooking({ exp: b.experience_id, date: trip, people: b.participants, fromLink: false });
      return;
    }
    setBooking({
      exp: q.get("exp") ?? "mock-1",
      date: /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) ? date : example,
      people: Math.max(1, Math.floor(Number(q.get("people"))) || 2),
      fromLink: q.has("date"),
    });
  }, [router]);

  const sample = MOCK_EXPERIENCES.find((e) => e.id === booking.exp) ?? MOCK_EXPERIENCES[0];
  const points = [EXTRA_POINTS[sample.title], [sample.departureTime, sample.departurePoint]].filter(Boolean) as string[][];
  const chosen = points.length === 1 ? points[0][1] : point;
  const total = due ? due.total : sample.price * booking.people + FEE;
  const installments = !due && booking.date ? partialPlan(total, todayRD(), booking.date) : null;
  const payments = plan === "partial" && installments ? installments : null;
  const today = due ? due.amount : payments ? payments[0].amount : total;
  const people = `${booking.people} ${booking.people === 1 ? "persona" : "personas"}`;

  const errors = {
    number: numberError(card.number),
    expiry: expiryError(card.expiry, todayRD(), due ? due.lastDate : payments?.[payments.length - 1].date),
    cvc: cvcError(card.cvc, card.number),
  };
  const brand = cardBrand(card.number);

  // El error sale al salir del campo o al intentar pagar
  const field = (name: keyof typeof card, format: (v: string) => string) => ({
    id: name,
    type: "text",
    inputMode: "numeric" as const,
    value: card[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setCard({ ...card, [name]: format(e.target.value) }),
    onBlur: () => setTouched((t) => ({ ...t, [name]: true })),
    "aria-invalid": touched[name] && !!errors[name],
    "aria-describedby": `${name}-error`,
    className: "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#3DAA7A]",
    style: touched[name] && errors[name] ? { borderColor: "#E8694A" } : undefined,
  });
  const error = (name: keyof typeof card) =>
    touched[name] && errors[name] ? <p id={`${name}-error`} className="mt-1 text-xs" style={{ color: "#E8694A" }}>{errors[name]}</p> : null;

  // Un enlace viejo o alterado no debe terminar en un pago de otra cosa
  const unavailable = !due && !!booking.date && (
    !MOCK_EXPERIENCES.some((e) => e.id === booking.exp) ||
    booking.people > sample.spotsLeft ||
    (booking.fromLink && (booking.date < todayRD() || !hasDeparture(sample.days, new Date(`${booking.date}T12:00:00Z`))))
  );

  // Solo se reserva con cuenta
  useEffect(() => {
    createClient().auth.getUser().then(({ data }) => {
      if (data.user) setLogged(true);
      else router.replace(`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`);
    });
  }, [router]);

  async function handlePay() {
    if (errors.number || errors.expiry || errors.cvc) {
      setTouched({ number: true, expiry: true, cvc: true });
      return;
    }
    setLoading(true);
    await new Promise(r => setTimeout(r, 2000));
    if (due) {
      document.cookie = `${paidCookie(due.id)}=${due.paidAfter}; path=/; max-age=2592000`;
      // replace: «atrás» no debe volver a la pantalla de pago
      router.replace(`/profile/bookings/${due.id}?ok=pago`);
      router.refresh();
      return;
    }
    setStep(2);
    window.scrollTo(0, 0);
    setLoading(false);
  }

  if (!logged || !booking.date) return <div style={{ backgroundColor: "var(--fondo)", minHeight: "100vh" }} />;

  if (unavailable) {
    return (
      <div style={{ backgroundColor: "var(--fondo)", minHeight: "100vh" }}>
        <Navbar />
        <div className="max-w-md mx-auto px-4 py-16 text-center">
          <h1 className="text-xl font-bold text-gray-900 mb-2">Esa reserva ya no está disponible</h1>
          <p className="text-sm text-gray-500 mb-6">La fecha o la cantidad de personas cambió. Elige de nuevo.</p>
          <Link href={MOCK_EXPERIENCES.some((e) => e.id === booking.exp) ? `/experiences/${booking.exp}` : "/experiences"} className="inline-block px-6 py-3 rounded-xl text-white font-semibold text-sm" style={{ backgroundColor: "#3DAA7A" }}>
            Elegir otra fecha
          </Link>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div style={{ backgroundColor: "var(--fondo)", minHeight: "100vh" }}>
        <Navbar />
        <div className="max-w-lg mx-auto px-4 py-16 text-center">
          <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl" style={{ backgroundColor: "#3DAA7A20" }}>
            🎉
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-3">{payments ? "¡Cupo apartado!" : "¡Reserva confirmada!"}</h1>
          <p className="text-gray-500 mb-2">Te avisaremos de cualquier novedad aquí en Routa.</p>
          <p className="text-sm font-medium text-gray-700 mb-2">
            {payments ? "🎟️ Tu ticket sale cuando completes el pago." : "🎟️ Tu ticket ya está disponible en Mis reservas."}
          </p>
          <p className="text-sm font-semibold mb-8" style={{ color: "#3DAA7A" }}>Código de reserva: #{ticketCode("res-1")}</p>
          <div className="bg-white rounded-2xl border border-gray-100 p-6 text-left mb-4 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-3">¿Desde dónde sales?</h3>
            <div className="space-y-2 mb-4">
              {points.map(([time, place]) => (
                <label key={place} className="flex items-center gap-3 p-3 rounded-xl border cursor-pointer text-sm" style={{ borderColor: chosen === place ? "#3DAA7A" : "var(--borde)", backgroundColor: chosen === place ? "#3DAA7A14" : undefined }}>
                  <input type="radio" name="punto" checked={chosen === place} onChange={() => { setPoint(place); setSaved(false); }} style={{ accentColor: "#3DAA7A" }} />
                  <span className="font-semibold" style={{ color: "var(--verde-texto)" }}>{time}</span>
                  <span className="text-gray-700">{place}</span>
                </label>
              ))}
            </div>
            <label htmlFor="notas" className="block text-xs font-semibold text-gray-600 mb-1">Alergias o peticiones (opcional)</label>
            <textarea id="notas" rows={3} value={notes} onChange={(e) => { setNotes(e.target.value); setSaved(false); }} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#3DAA7A] resize-none" />
            <button type="button" disabled={!chosen} onClick={() => { if (MOCK) savePoint(sample.id, chosen, notes); setSaved(true); }} className="mt-3 w-full py-3 rounded-xl text-white font-semibold text-sm cursor-pointer disabled:opacity-50 disabled:cursor-default" style={{ backgroundColor: "#3DAA7A" }}>
              {saved ? "✓ Guardado" : "Guardar"}
            </button>
            {!chosen && <p className="mt-2 text-xs text-center" style={{ color: "#E8694A" }}>Elige un punto de salida para guardar.</p>}
            <p className="mt-2 text-xs text-gray-400 text-center">Puedes cambiarlo cuando quieras en Mis reservas.</p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-6 text-left mb-8 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-4">Resumen de tu reserva</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex justify-between"><span>Experiencia</span><span className="font-medium text-gray-900">{sample.title}</span></div>
              <div className="flex justify-between"><span>Fecha</span><span>{format(booking.date, { day: "numeric", month: "long", year: "numeric" })}</span></div>
              <div className="flex justify-between"><span>Personas</span><span>{people}</span></div>
              <div className="flex justify-between font-semibold text-gray-900 pt-2 border-t border-gray-100"><span>{payments ? "Pagado hoy" : "Total pagado"}</span><span>{money(today)} USD</span></div>
              {payments && <div className="flex justify-between"><span>Total de la reserva</span><span>{money(total)} USD</span></div>}
              {payments?.slice(1).map((p) => (
                <div key={p.date} className="flex justify-between font-semibold" style={{ color: "#E8694A" }}><span>Pendiente · {format(p.date)}</span><span>{money(p.amount)}</span></div>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <Link href="/" className="py-3 rounded-xl text-white font-semibold text-sm" style={{ backgroundColor: "#E8694A" }}>
              Descubrir más experiencias
            </Link>
            <Link href="/profile/bookings" className="py-3 rounded-xl font-semibold text-sm border border-gray-200 text-gray-700">
              Ver mis reservas
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: "var(--fondo)", minHeight: "100vh" }}>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{due ? "Completa tu pago" : "Confirmar reserva"}</h1>

        {/* Steps */}
        <div className={due ? "hidden" : "flex items-center gap-2 mb-8"}>
          {[["1", "Pago"], ["2", "Confirmación"]].map(([n, label], i) => (
            <div key={n} className="flex items-center gap-2">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                style={step > i ? { backgroundColor: "#3DAA7A", color: "white" } : step === i + 1 ? { backgroundColor: "#2B5E41", color: "white" } : { backgroundColor: "var(--borde)", color: "var(--texto-4)" }}
              >
                {step > i + 1 ? "✓" : n}
              </div>
              <span className={`text-sm ${step === i + 1 ? "font-semibold text-gray-900" : "text-gray-400"}`}>{label}</span>
              {i < 1 && <div className="w-8 h-px bg-gray-200" />}
            </div>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row gap-6">

          {/* Formulario */}
          <div className="flex-1">
            {step === 1 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                {!due && <>
                <h2 className="font-semibold text-gray-900 mb-3">¿Cómo quieres pagar?</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                  {([
                    ["full", "Pagar completo", `${money(total)} hoy`],
                    ["partial", "Pagar parcial", installments ? `${installments.length} pagos · ${money(installments[0].amount)} hoy` : "No disponible para esta fecha"],
                  ] as const).map(([value, label, detail]) => (
                    <div key={value} className="relative grid">
                    <label className={`flex items-center gap-3 p-4 rounded-xl border-2 ${value === "partial" && !installments ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`} style={{ borderColor: plan === value ? "#3DAA7A" : "var(--borde)", backgroundColor: plan === value ? "#3DAA7A14" : undefined }}>
                      <input type="radio" name="plan" checked={plan === value} onChange={() => setPlan(value)} disabled={value === "partial" && !installments} className="sr-only peer" />
                      <span aria-hidden="true" className="w-5 h-5 rounded-full flex items-center justify-center text-xs text-white flex-shrink-0 peer-focus-visible:ring-2 peer-focus-visible:ring-green-400" style={{ backgroundColor: plan === value ? "#3DAA7A" : "transparent", border: plan === value ? "none" : "2px solid var(--borde)" }}>
                        {plan === value ? "✓" : ""}
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-gray-900">{label}</span>
                        <span className="block text-xs text-gray-500">{detail}</span>
                      </span>
                    </label>
                    {value === "partial" && (
                      <span className="group absolute -top-2 -right-2">
                        <button type="button" aria-label="Cómo funciona el pago parcial" aria-describedby="ayuda-parcial" className="w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold text-white cursor-help" style={{ backgroundColor: "#E8694A" }}>
                          !
                        </button>
                        <span id="ayuda-parcial" role="tooltip" className="pointer-events-none absolute right-0 top-full mt-2 w-64 p-3 rounded-xl bg-white border border-gray-200 shadow-lg text-xs text-gray-700 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity z-20">
                          <strong className="block mb-1 text-gray-900">Cómo funciona</strong>
                          Pagas una parte hoy y el resto cada quincena (los 15 y 30).
                          <span className="block mt-2">• Hasta 3 pagos, según la fecha del viaje.</span>
                          <span className="block">• El último, al menos 7 días antes de viajar.</span>
                          <span className="block">• Si el viaje está muy cerca, solo pago completo.</span>
                        </span>
                      </span>
                    )}
                    </div>
                  ))}
                </div>
                <p className="-mt-3 mb-5 text-xs"><Link href="/preguntas-frecuentes" target="_blank" className="font-semibold underline" style={{ color: "var(--verde-texto)" }}>Ver cómo funciona, con ejemplos</Link></p>
                {payments && (
                  <ol className="-mt-3 mb-6 rounded-xl border border-gray-100 divide-y divide-gray-100 text-sm">
                    {payments.map((p, i) => (
                      <li key={p.date} className="flex justify-between px-4 py-2.5">
                        <span className="text-gray-700">Pago {i + 1} · {i === 0 ? "hoy" : format(p.date)}</span>
                        <span className="font-semibold text-gray-900">{money(p.amount)}</span>
                      </li>
                    ))}
                  </ol>
                )}
                </>}
                <h2 className="font-semibold text-gray-900 mb-3">Método de pago</h2>
                <div className="border-2 rounded-xl p-4 mb-4 flex items-center gap-3" style={{ borderColor: "#3DAA7A", backgroundColor: "#3DAA7A14" }}>
                  <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center" style={{ borderColor: "#3DAA7A" }}>
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "#3DAA7A" }} />
                  </div>
                  <span className="text-sm font-medium text-gray-900">💳 Tarjeta de crédito / débito</span>
                </div>
                <div className="space-y-3">
                  <div>
                    <label htmlFor="number" className="block text-xs font-semibold text-gray-600 mb-1">Número de tarjeta</label>
                    <div className="relative">
                      <input {...field("number", formatNumber)} autoComplete="cc-number" placeholder="1234 5678 9012 3456" />
                      {brand && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold" style={{ color: "var(--verde-texto)" }}>{brand}</span>}
                    </div>
                    {error("number")}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="expiry" className="block text-xs font-semibold text-gray-600 mb-1">Vencimiento</label>
                      <input {...field("expiry", formatExpiry)} autoComplete="cc-exp" placeholder="MM/AA" />
                      {error("expiry")}
                    </div>
                    <div>
                      <label htmlFor="cvc" className="block text-xs font-semibold text-gray-600 mb-1">CVC</label>
                      <input {...field("cvc", (v) => digits(v).slice(0, cvcLength(card.number)))} autoComplete="cc-csc" placeholder={cvcLength(card.number) === 4 ? "1234" : "123"} />
                      {error("cvc")}
                    </div>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-gray-50 rounded-xl flex items-center gap-2 text-xs text-gray-500">
                  🔒 Pago seguro procesado por Stripe.
                </div>
                {payments && (
                  <div className="mt-4 p-4 rounded-xl border" style={{ borderColor: "#E8694A66", backgroundColor: "#E8694A0F" }}>
                    <ul className="text-xs text-gray-700 space-y-1.5 mb-3">
                      <li>💳 Las cuotas se cobran solas a tu tarjeta en cada fecha. También puedes pagarlas antes.</li>
                      <li>🎟️ Tu ticket sale cuando completes el pago.</li>
                      <li>⏳ Si un cobro falla, tienes hasta 3 días para pagar; después se cancela la reserva.</li>
                      <li>↩️ Si se cancela por falta de pago, el primer pago ({money(payments[0].amount)}) no se devuelve; lo demás sí.</li>
                    </ul>
                    <label className="flex items-start gap-2 text-sm font-medium text-gray-900 cursor-pointer">
                      <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-0.5 w-4 h-4 flex-shrink-0" style={{ accentColor: "#3DAA7A" }} />
                      Autorizo los cobros en estas fechas y acepto las condiciones.
                    </label>
                  </div>
                )}
                {!!payments && !accepted && <p className="mt-3 text-xs text-center" style={{ color: "#E8694A" }}>Marca la casilla de arriba para continuar.</p>}
                <button
                  onClick={handlePay}
                  disabled={loading || (!!payments && !accepted)}
                  className="mt-6 w-full py-3.5 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
                  style={{ backgroundColor: "#E8694A" }}
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" opacity="0.3" />
                        <path d="M3 12a9 9 0 019-9" strokeLinecap="round" />
                      </svg>
                      Procesando pago...
                    </>
                  ) : `${due ? "Pagar" : "Confirmar y pagar"} ${money(today)} USD`}
                </button>
              </div>
            )}
          </div>

          {/* Resumen */}
          <div className="order-first lg:order-none lg:w-80 flex-shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm sticky top-24">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Resumen</h3>
                <Link replace={!!due} href={due ? `/profile/bookings/${due.id}` : `/experiences/${sample.id}?date=${booking.date}&people=${booking.people}`} className="text-xs font-semibold underline" style={{ color: "var(--verde-texto)" }}>{due ? "Volver" : "Cambiar"}</Link>
              </div>
              <div className="mb-4 pb-4 border-b border-gray-100">
                {sample.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={sample.imageUrl} alt="" className="hidden lg:block w-full h-32 object-cover rounded-xl mb-3" />
                )}
                <p className="font-semibold text-gray-900 text-sm">{sample.title}</p>
                <p className="mt-1 text-xs text-gray-600 lg:hidden">📅 {format(booking.date)} · 👥 {people}</p>
                <button type="button" aria-expanded={detail} onClick={() => setDetail(!detail)} className="mt-2 text-xs font-semibold underline lg:hidden" style={{ color: "var(--verde-texto)" }}>{detail ? "Ocultar detalle" : "Ver detalle"}</button>
                <div className={detail ? "" : "hidden lg:block"}>
                <div className="mt-2 space-y-1.5 text-xs text-gray-600">
                  <p>📍 {sample.location}, {sample.country}</p>
                  <p>📅 {format(booking.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
                  <p>⏳ {sample.duration >= 24 ? `${Math.round(sample.duration / 24)} días` : sample.duration >= 8 ? "Día completo" : `${sample.duration} horas`}</p>
                  <p>👥 {people}</p>
                </div>
                <p className="mt-3 text-xs font-semibold text-gray-900">{points.length > 1 ? "Hora y puntos de salida" : "Hora y punto de salida"}</p>
                {points.map(([time, place]) => (
                  <p key={place} className="mt-1 text-xs text-gray-600">🚌 <span className="font-semibold" style={{ color: "var(--verde-texto)" }}>{time}</span> · {place}</p>
                ))}
                {!due && points.length > 1 && <p className="mt-1 text-xs text-gray-400">Eliges el tuyo después de pagar.</p>}
                </div>
              </div>
              <div className="space-y-2 text-sm text-gray-600">
                {due ? (
                  <>
                    <div className="flex justify-between"><span>Ya pagado</span><span>{money(due.before)}</span></div>
                    <div className="flex justify-between font-semibold" style={{ color: "#E8694A" }}><span>Pagas hoy</span><span>{money(due.amount)}</span></div>
                    {due.left > 0 && (
                      <div className="rounded-xl p-3" style={{ backgroundColor: "#FACC1522" }}>
                        <div className="flex justify-between font-semibold text-gray-900"><span>Tu próxima cuota</span><span>{money(due.left)}</span></div>
                        {due.next && <p className="mt-1 text-xs text-gray-600">Próximo pago: el {format(due.next, { day: "numeric", month: "long" })}</p>}
                      </div>
                    )}
                  </>
                ) : (
                  <div className={`space-y-2 ${detail ? "" : "hidden lg:block"}`}>
                    <div className="flex justify-between"><span>${sample.price} × {people}</span><span>{money(sample.price * booking.people)}</span></div>
                    <div className="flex justify-between"><span>Tarifa de servicio</span><span>{money(FEE)}</span></div>
                  </div>
                )}
                <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-100"><span>Total</span><span>{money(total)} USD</span></div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <footer className="border-t border-gray-100 mt-8">
        <div className="max-w-4xl mx-auto px-4 py-6 flex flex-col items-center gap-3 text-sm text-gray-500">
          <nav className="flex flex-wrap justify-center gap-x-7 gap-y-2">
            {[["/terms", "Términos y condiciones"], ["/privacy", "Privacidad"], ["/preguntas-frecuentes", "Preguntas frecuentes"]].map(([href, label]) => (
              <Link key={href} href={href} target="_blank" className="transition-colors hover:text-green-700">{label}</Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
