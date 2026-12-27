"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/ui/Logo";
import { createClient } from "@/lib/supabase/client";

function Spinner() {
  return (
    <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" opacity="0.3" />
      <path d="M3 12a9 9 0 019-9" strokeLinecap="round" />
    </svg>
  );
}

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setSuccess(true);
    setTimeout(() => router.push("/login"), 2500);
  }

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: "var(--fondo)" }}>

      {/* Panel izquierdo */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12" style={{ backgroundColor: "#2B5E41" }}>
        <Link href="/"><Logo size="md" darkBg /></Link>
        <div className="text-white">
          <h2 className="text-4xl font-bold mb-4 leading-tight">
            Nueva contraseña,<br />nueva aventura
          </h2>
          <p className="text-green-200 text-lg">
            Elige una contraseña segura para proteger tu cuenta en Routa.
          </p>
        </div>
        <p className="text-green-300 text-xs">© 2026 Routa — itsrouta.com</p>
      </div>

      {/* Panel derecho */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">

          <div className="lg:hidden mb-8 flex justify-center">
            <Logo size="md" />
          </div>

          {success ? (
            <div className="text-center">
              <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5 text-3xl" style={{ backgroundColor: "#3DAA7A20" }}>
                ✅
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">¡Contraseña actualizada!</h1>
              <p className="text-gray-400 text-sm mb-6">
                Tu contraseña fue cambiada exitosamente. Redirigiendo al login...
              </p>
              <Link href="/login" className="text-sm font-semibold" style={{ color: "#3DAA7A" }}>
                Ir al login ahora →
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">Restablecer contraseña</h1>
              <p className="text-gray-400 text-sm mb-8">
                Ingresa tu nueva contraseña para recuperar el acceso.
              </p>

              {error && (
                <div className="mb-4 px-4 py-3 rounded-xl text-sm text-red-700 bg-red-50 border border-red-200">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nueva contraseña</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={e => { setPassword(e.target.value); setError(null); }}
                      required
                      placeholder="Mínimo 8 caracteres"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
                    >
                      {showPassword ? "Ocultar" : "Ver"}
                    </button>
                  </div>
                  {password && (
                    <div className="mt-1.5 flex gap-1">
                      {[password.length >= 8, /[A-Z]/.test(password), /[0-9]/.test(password)].map((ok, i) => (
                        <div key={i} className="flex-1 h-1 rounded-full" style={{ backgroundColor: ok ? "#3DAA7A" : "var(--borde)" }} />
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Confirmar contraseña</label>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={e => { setConfirmPassword(e.target.value); setError(null); }}
                    required
                    placeholder="Repite tu contraseña"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl text-white font-semibold text-sm disabled:opacity-60 flex items-center justify-center gap-2"
                  style={{ backgroundColor: "#E8694A" }}
                >
                  {loading ? <><Spinner /> Actualizando...</> : "Actualizar contraseña"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
