// Pagos parciales en la simulación: en una cookie, cuántas cuotas lleva pagadas cada reserva
import { partialPlan } from "@/lib/payment-plan";

export const paidCookie = (bookingId: string) => `routa_paid_${bookingId}`;

/** Cuotas de una reserva pendiente. Con plan parcial la primera se paga al reservar; sin plan, falta todo. */
export function paymentState(total: number, created: string, trip: string, cookie?: string) {
  const day = created.slice(0, 10);
  const partial = partialPlan(total, day, trip);
  const plan = partial ?? [{ date: day, amount: total }];
  const paid = Math.min(plan.length, Math.max(partial ? 1 : 0, Number(cookie) || 0));
  const rest = plan.slice(paid).reduce((sum, p) => sum + p.amount, 0);
  return { plan, paid, rest: Math.round(rest * 100) / 100, done: paid === plan.length };
}

export const money = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;
export const shortDate = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("es-DO", { day: "numeric", month: "long", timeZone: "UTC" });
export const todayRD = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Santo_Domingo" });

export function dueIn(date: string) {
  const days = Math.round((Date.parse(date) - Date.parse(todayRD())) / 86400000);
  return days < 0 ? "vencido" : days === 0 ? "vence hoy" : days === 1 ? "vence mañana" : `en ${days} días`;
}
