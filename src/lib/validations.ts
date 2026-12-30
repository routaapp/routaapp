// Reglas compartidas por login, registro y recuperación de contraseña
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const PASSWORD_RULES = [
  { label: "8 caracteres o más", ok: (p: string) => p.length >= 8 },
  { label: "Una mayúscula", ok: (p: string) => /\p{Lu}/u.test(p) },
  { label: "Un número", ok: (p: string) => /\d/.test(p) },
  { label: "Un símbolo (!@#$)", ok: (p: string) => /[^\p{L}\d\s]/u.test(p) },
];

export function passwordError(password: string): string | undefined {
  if (!password) return "La contraseña es requerida.";
  const missing = PASSWORD_RULES.filter((r) => !r.ok(password)).map((r) => r.label);
  return missing.length ? `Falta: ${missing.join(", ")}.` : undefined;
}
