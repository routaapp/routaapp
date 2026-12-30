export type Brand = "Visa" | "Mastercard" | "American Express" | null;

export const digits = (v: string) => v.replace(/\D/g, "");

export function cardBrand(number: string): Brand {
  const n = digits(number);
  if (/^4/.test(n)) return "Visa";
  if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/.test(n)) return "Mastercard";
  if (/^3[47]/.test(n)) return "American Express";
  return null;
}

// Espacios como vienen en el plástico: 4-4-4-4, y 4-6-5 en American Express
export function formatNumber(v: string): string {
  const amex = cardBrand(v) === "American Express";
  const n = digits(v).slice(0, amex ? 15 : 19);
  if (amex) return [n.slice(0, 4), n.slice(4, 10), n.slice(10)].filter(Boolean).join(" ");
  return n.replace(/(.{4})(?=.)/g, "$1 ");
}

export function formatExpiry(v: string): string {
  let n = digits(v);
  if (/^[2-9]/.test(n)) n = `0${n}`;
  n = n.slice(0, 4);
  return n.length > 2 ? `${n.slice(0, 2)}/${n.slice(2)}` : n;
}

export const cvcLength = (number: string) => (cardBrand(number) === "American Express" ? 4 : 3);

// Algoritmo de Luhn: detecta números mal escritos
function luhn(n: string): boolean {
  let sum = 0;
  for (let i = 0; i < n.length; i++) {
    let d = Number(n[n.length - 1 - i]);
    if (i % 2 === 1) d = d * 2 > 9 ? d * 2 - 9 : d * 2;
    sum += d;
  }
  return sum % 10 === 0;
}

export function numberError(v: string): string {
  const n = digits(v);
  const brand = cardBrand(n);
  const lengths = brand === "American Express" ? [15] : brand === "Mastercard" ? [16] : brand === "Visa" ? [13, 16, 19] : [14, 16, 19];
  if (!n) return "Escribe el número de tu tarjeta.";
  if (!lengths.includes(n.length)) return "Faltan o sobran números.";
  return luhn(n) ? "" : "Ese número no es válido. Revísalo.";
}

// today y lastCharge en formato AAAA-MM-DD
export function expiryError(v: string, today: string, lastCharge?: string): string {
  const match = /^(\d{2})\/(\d{2})$/.exec(v);
  if (!match) return "Escribe el mes y el año: MM/AA.";
  const month = Number(match[1]);
  if (month < 1 || month > 12) return "El mes va del 01 al 12.";
  const expires = `20${match[2]}-${match[1]}`;
  if (expires < today.slice(0, 7)) return "Tu tarjeta está vencida.";
  if (Number(`20${match[2]}`) > Number(today.slice(0, 4)) + 20) return "Revisa el año.";
  if (lastCharge && expires < lastCharge.slice(0, 7)) return "Tu tarjeta vence antes del último cobro.";
  return "";
}

export function cvcError(v: string, number: string): string {
  const length = cvcLength(number);
  return v.length === length ? "" : `Son ${length} números.`;
}
