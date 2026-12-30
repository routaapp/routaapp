"use client";

import { useState } from "react";
import PasswordRules, { PasswordMatch } from "@/components/ui/PasswordRules";
import { createClient } from "@/lib/supabase/client";
import { passwordError } from "@/lib/validations";

type Field = "current" | "next" | "confirm";

export default function PasswordForm({ email, onClose }: { email: string; onClose: () => void }) {
  const [values, setValues] = useState({ current: "", next: "", confirm: "" });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const { current, next, confirm } = values;

  const errors: Record<Field, string> = {
    current: current ? "" : "Escribe tu contraseña actual.",
    next: passwordError(next) || (next === current ? "Usa una contraseña distinta a la actual." : ""),
    confirm: confirm && next === confirm ? "" : "Las contraseñas no coinciden.",
  };
  const warn = (f: Field) => !!touched[f] && !!errors[f];

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ current: true, next: true, confirm: true });
    setError("");
    if (errors.current || errors.next || errors.confirm) return;
    setLoading(true);
    const supabase = createClient();
    // La actual se comprueba antes de cambiarla: que no lo haga otra persona con la sesión abierta
    const check = await supabase.auth.signInWithPassword({ email, password: current });
    const result = check.error ? null : await supabase.auth.updateUser({ password: next });
    setLoading(false);
    if (!result) return setError("La contraseña actual no es correcta.");
    if (result.error) return setError("No se pudo cambiar la contraseña. Inténtalo de nuevo.");
    setDone(true);
    setTimeout(onClose, 2500);
  }

  if (done) return <p role="status" className="rounded-xl p-4 text-center text-sm font-semibold" style={{ backgroundColor: "#3DAA7A1F", color: "var(--verde-texto)" }}>🎉 ¡Listo! Tu contraseña se cambió.</p>;

  const input = (f: Field, label: string, placeholder: string, autoComplete: string) => (
    <>
      <label htmlFor={`pw-${f}`} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        id={`pw-${f}`}
        type={show ? "text" : "password"}
        value={values[f]}
        onChange={(e) => { setValues({ ...values, [f]: e.target.value }); setError(""); }}
        onBlur={() => setTouched((t) => ({ ...t, [f]: true }))}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={warn(f)}
        className={`w-full border rounded-xl px-4 py-3 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-green-400 ${warn(f) ? "border-red-400" : "border-gray-200"}`}
      />
    </>
  );

  return (
    <form onSubmit={save} noValidate className="space-y-4">
      <div>
        {input("current", "Contraseña actual", "La que usas hoy", "current-password")}
        <p className="h-4 mt-1 text-xs text-red-500">{warn("current") ? errors.current : error}</p>
      </div>
      <div>
        {input("next", "Contraseña nueva", "Mínimo 8 caracteres", "new-password")}
        <PasswordRules password={next} warn={warn("next")} />
        {warn("next") && next === current && <p className="mt-1 text-xs text-red-500">{errors.next}</p>}
      </div>
      <div>
        {input("confirm", "Confirmar contraseña nueva", "Repite la nueva", "new-password")}
        <PasswordMatch password={next} confirm={confirm} warn={warn("confirm")} />
      </div>
      <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="w-4 h-4" style={{ accentColor: "#3DAA7A" }} />
        Ver contraseñas
      </label>
      <div className="flex gap-2">
        <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border border-gray-200 bg-white text-sm text-gray-600">Cancelar</button>
        <button disabled={loading} className="flex-1 py-3 rounded-xl text-white text-sm font-semibold disabled:opacity-60" style={{ backgroundColor: "#3DAA7A" }}>
          {loading ? "Guardando..." : "Cambiar contraseña"}
        </button>
      </div>
    </form>
  );
}
