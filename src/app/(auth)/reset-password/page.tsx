"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/ui/Logo";
import BackHome from "@/components/ui/BackHome";
import PasswordRules, { PasswordMatch } from "@/components/ui/PasswordRules";
import { createClient } from "@/lib/supabase/client";
import { passwordError } from "@/lib/validations";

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
  const [guia, setGuia] = useState<boolean | null>(null);
  const [touched, setTouched] = useState({ password: false, confirm: false });

  // El enlace del correo ya inicia sesión: el rol de la cuenta dice quién es
  useEffect(() => {
    createClient().auth.getUser().then(({ data }) => setGuia(data.user?.user_metadata?.role === "provider"));
  }, []);

  const passwordMsg = touched.password ? passwordError(password) : undefined;
  const confirmMsg = !touched.confirm ? undefined
    : !confirmPassword ? "Confirma tu contraseña."
    : password !== confirmPassword ? "Las contraseñas no coinciden." : undefined;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    setTouched({ password: true, confirm: true });
    if (passwordError(password) || password !== confirmPassword) return;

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
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 sticky top-0 h-screen" style={{ backgroundColor: "#2B5E41" }}>
        <Link href="/"><Logo size="md" darkBg /></Link>
        <div className="text-white">
          <p className={`text-6xl font-extrabold mb-8 leading-none ${guia === null ? "invisible" : ""}`} style={{ color: "#6FCFAB" }}>{guia ? "Guías y agencias" : "Turista"}</p>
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
      <div className="relative flex-1 flex items-center justify-center px-6 py-16">
        <BackHome />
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

              <form onSubmit={handleSubmit} className="space-y-1" noValidate>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nueva contraseña</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={e => { setPassword(e.target.value); setError(null); }}
                      onBlur={() => setTouched(v => ({ ...v, password: true }))}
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
                  <PasswordRules password={password} warn={!!passwordMsg} />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Confirmar contraseña</label>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={e => { setConfirmPassword(e.target.value); setError(null); }}
                    onBlur={() => setTouched(v => ({ ...v, confirm: true }))}
                    required
                    placeholder="Repite tu contraseña"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
                  />
                  <PasswordMatch password={password} confirm={confirmPassword} warn={!!confirmMsg} />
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
