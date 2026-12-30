"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Logo from "@/components/ui/Logo";
import BackHome from "@/components/ui/BackHome";
import { createClient } from "@/lib/supabase/client";
import { EMAIL } from "@/lib/validations";
import { MOCK } from "@/lib/mock/flag";

function ForgotForm() {
  const inicial = useSearchParams().get("guia") === "1";
  const [guia, setGuia] = useState(inicial);
  const loginHref = guia ? "/login?guia=1" : "/login";
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!EMAIL.test(email.trim())) {
      setError(email.trim() ? "Ingresa un email válido, como tu@email.com." : "El email es requerido.");
      return;
    }
    // Simulado: un correo con «agencia», «guia» o «proveedor» es de agencia; el resto, de turista.
    // Con Supabase real esta comprobación falta: ver docs/DATOS.md
    if (MOCK && /agencia|guia|proveedor/i.test(email) !== guia) {
      setError(`No encontramos ninguna cuenta de ${guia ? "agencia" : "turista"} con ese email.`);
      return;
    }
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      }
    );

    setLoading(false);

    if (resetError) {
      setError(resetError.message);
      return;
    }

    setSent(true);
  }

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: "var(--fondo)" }}>

      {/* Panel izquierdo */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 sticky top-0 h-screen" style={{ backgroundColor: "#2B5E41" }}>
        <Link href="/"><Logo size="md" darkBg /></Link>
        <div className="text-white">
          <p className="text-6xl font-extrabold mb-8 leading-none" style={{ color: "#6FCFAB" }}>{guia ? "Guías y agencias" : "Turista"}</p>
          <h2 className="text-4xl font-bold mb-4 leading-tight">
            No te preocupes,<br />te ayudamos a iniciar sesión
          </h2>
          <p className="text-green-200 text-lg">
            Te enviamos un enlace para restablecer tu contraseña en segundos.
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

          {sent ? (
            <div className="text-center">
              <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5 text-3xl" style={{ backgroundColor: "#3DAA7A20" }}>
                ✉️
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">¡Revisa tu email!</h1>
              <p className="text-gray-400 text-sm mb-6">
                Enviamos un enlace de recuperación de tu cuenta de {guia ? "agencia" : "turista"} a <strong>{email}</strong>.
                Revisa también tu carpeta de spam.
              </p>
              <Link href={loginHref} className="text-sm font-semibold" style={{ color: "#3DAA7A" }}>
                ← Volver al inicio de sesión
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">¿Olvidaste tu contraseña?</h1>
              <p className="text-gray-400 text-sm mb-8">
                Escribe tu email y te enviamos un enlace para restablecerla.
              </p>

              <div className="flex rounded-xl overflow-hidden border border-gray-200 mb-6">
                {[false, true].map((esGuia) => (
                  <button
                    key={String(esGuia)}
                    type="button"
                    aria-pressed={guia === esGuia}
                    onClick={() => { setGuia(esGuia); setEmail(""); setError(null); }}
                    className="flex-1 py-2.5 text-sm font-semibold transition-colors"
                    style={{ backgroundColor: guia === esGuia ? "#2B5E41" : "var(--superficie)", color: guia === esGuia ? "white" : "var(--texto-3)" }}
                  >
                    {esGuia ? "Soy agencia o guía" : "Soy turista"}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="space-y-3" noValidate>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setError(null); }}
                    onBlur={() => { if (email && !EMAIL.test(email.trim())) setError("Ingresa un email válido, como tu@email.com."); }}
                    required
                    placeholder="tu@email.com"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
                  />
                </div>

                <p className="h-4 text-xs leading-4 text-red-500 truncate" title={error ?? undefined}>{error}</p>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl text-white font-semibold text-sm disabled:opacity-60 flex items-center justify-center gap-2"
                  style={{ backgroundColor: "#E8694A" }}
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      </svg>
                      Enviando...
                    </>
                  ) : "Enviar enlace de recuperación"}
                </button>
              </form>
              <p className="text-center mt-6">
                <Link href={loginHref} className="text-sm font-semibold hover:underline" style={{ color: "#3DAA7A" }}>← Volver al inicio de sesión</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// useSearchParams necesita Suspense para que next build pueda generar la página
export default function ForgotPasswordPage() {
  return (
    <Suspense>
      <ForgotForm />
    </Suspense>
  );
}
