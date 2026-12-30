import { PASSWORD_RULES } from "@/lib/validations";

// Lista de requisitos: gris pendiente, verde cumplido, rojo si ya saliste del campo y falta
function Rule({ label, ok, warn }: { label: string; ok: boolean; warn: boolean }) {
  const color = ok ? "#16A34A" : warn ? "#EF4444" : "#9CA3AF";
  return (
    <li className={`flex items-center gap-1.5 text-xs leading-5 ${ok ? "font-bold" : ""}`} style={{ color }}>
      <span className="w-3.5 text-center font-bold" aria-hidden="true">{ok ? "✓" : "○"}</span>
      {label}
      <span className="sr-only">{ok ? ": cumplido" : ": pendiente"}</span>
    </li>
  );
}

export default function PasswordRules({ password, warn }: { password: string; warn: boolean }) {
  return (
    <ul className="mt-1.5 grid grid-cols-2 gap-x-3">
      {PASSWORD_RULES.map((r) => <Rule key={r.label} label={r.label} ok={r.ok(password)} warn={warn} />)}
    </ul>
  );
}

export function PasswordMatch({ password, confirm, warn }: { password: string; confirm: string; warn: boolean }) {
  return (
    <ul className="mt-1.5">
      <Rule label="Las contraseñas coinciden" ok={!!confirm && password === confirm} warn={warn} />
    </ul>
  );
}
