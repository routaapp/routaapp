export interface Payment { date: string; amount: number }

const DAY = 86400000;
const toTime = (date: string) => Date.parse(`${date}T12:00:00Z`);
const iso = (time: number) => new Date(time).toISOString().slice(0, 10);
const daysBetween = (from: string, to: string) => Math.round((toTime(to) - toTime(from)) / DAY);

/** Siguiente quincena (día 15 o 30; en febrero, su último día) al menos 7 días después de `date` */
function nextQuincena(date: string) {
  let time = toTime(date) + 7 * DAY;
  for (;;) {
    const d = new Date(time);
    const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    if (d.getUTCDate() === 15 || d.getUTCDate() === Math.min(30, last)) return iso(time);
    time += DAY;
  }
}

/**
 * Cuotas del pago parcial: una hoy y hasta dos más, en las quincenas siguientes.
 * La última debe caer al menos 7 días antes del viaje; si no cabe ni una segunda cuota,
 * o faltan 14 días o menos, no hay pago parcial (devuelve null). Las fechas son AAAA-MM-DD.
 */
export const SERVICE_FEE = 9; // tarifa de servicio de ejemplo

export function partialPlan(total: number, today: string, trip: string): Payment[] | null {
  if (!(daysBetween(today, trip) > 14)) return null;
  const dates = [today];
  while (dates.length < 3) {
    const next = nextQuincena(dates[dates.length - 1]);
    if (daysBetween(next, trip) < 7) break;
    dates.push(next);
  }
  if (dates.length < 2) return null;
  const cents = Math.round(total * 100);
  const part = Math.round(cents / dates.length);
  // La última cuota absorbe los centavos
  return dates.map((date, i) => ({ date, amount: (i === dates.length - 1 ? cents - part * i : part) / 100 }));
}
