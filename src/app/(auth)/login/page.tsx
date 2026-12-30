"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Logo from "@/components/ui/Logo";
import BackHome from "@/components/ui/BackHome";
import { createClient } from "@/lib/supabase/client";

const PANEL_CONTENT = {
  traveler: {
    title: "Miles de experiencias\nte están esperando",
    subtitle: "Guías locales verificados. Pagos seguros. Aventuras reales en LATAM.",
  },
  provider: {
    title: "Gestiona tu negocio\ndesde cualquier lugar",
    subtitle: "Dashboard completo. Reservas en tiempo real. Pagos automáticos.",
  },
};

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

function Spinner() {
  return (
    <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" opacity="0.3" />
      <path d="M3 12a9 9 0 019-9" strokeLinecap="round" />
    </svg>
  );
}

// Validaciones del formulario
function validateLoginForm(email: string, password: string): string | null {
  if (!email.trim()) return "El email es requerido.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Ingresa un email valido.";
  if (!password) return "La contrasena es requerida.";
  if (password.length < 6) return "La contrasena debe tener al menos 6 caracteres.";
  return null;
}

// El key reinicia el formulario (valores y alertas) al cambiar entre turista y guía
function LoginByType() {
  const guia = useSearchParams().get("guia") === "1";
  return <LoginForm key={guia ? "guia" : "turista"} />;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") ?? "/";

  // La misma pantalla sirve para turistas y, con ?guia=1, para guías
  const guia = searchParams.get("guia") === "1";
  const panel = PANEL_CONTENT[guia ? "provider" : "traveler"];
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Si ya tiene sesion activa, redirigir a su destino
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        const role = data.user.user_metadata?.role as string | undefined;
        router.replace(role === "provider" ? "/dashboard" : "/");
      }
    });
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const validationError = validateLoginForm(email, password);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    const supabase = createClient();

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    setLoading(false);

    if (authError) {
      if (authError.message.includes("Invalid login credentials")) {
        setError("Email o contrasena incorrectos.");
      } else if (authError.message.includes("Email not confirmed")) {
        setError("Debes confirmar tu email antes de iniciar sesion.");
      } else {
        setError(authError.message);
      }
      return;
    }

    // Determinar destino segun rol
    const role = data.user?.user_metadata?.role as string | undefined;
    const dest = role === "provider" ? "/dashboard" : redirectTo === "/login" ? "/" : redirectTo;
    router.replace(dest);
    router.refresh();
  }

  async function handleSocialLogin(provider: "google") {
    setSocialLoading(provider);
    setError(null);
    const supabase = createClient();

    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { account_type: guia ? "provider" : "traveler" },
      },
    });

    if (authError) {
      setError(authError.message);
      setSocialLoading(null);
    }
    // Si no hay error, el browser redirige automaticamente al proveedor OAuth
  }

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: "var(--fondo)" }}>
      {/* Panel lateral */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 sticky top-0 h-screen" style={{ backgroundColor: "#2B5E41" }}>
        <Link href="/"><Logo size="md" darkBg /></Link>
        <div className="text-white">
          <p className="text-6xl font-extrabold mb-8 leading-none" style={{ color: "#6FCFAB" }}>{guia ? "Guías y agencias" : "Turista"}</p>
          <h2 className="text-4xl font-bold mb-4 leading-tight whitespace-pre-line">{panel.title}</h2>
          <p className="text-green-200 text-lg">{panel.subtitle}</p>
        </div>
        <p className="text-green-300 text-xs">2026 Routa - itsrouta.com</p>
      </div>

      {/* Formulario */}
      <div className="relative flex-1 flex items-center justify-center px-6 py-16">
        <BackHome />
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8 flex justify-center"><Logo size="md" /></div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Inicia sesión o regístrate</h1>
          <p className="text-gray-400 text-sm mb-6">{guia ? "Acceso para guías y agencias." : "Para reservar y guardar experiencias."}</p>

              <button
                type="button"
                onClick={() => handleSocialLogin("google")}
                disabled={!!socialLoading || loading}
                className="w-full py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-3 disabled:opacity-60 transition-opacity hover:bg-gray-50 mb-4"
                style={{ backgroundColor: "var(--superficie)", color: "var(--texto-2)", border: "1px solid var(--borde)" }}
              >
                {socialLoading === "google" ? <Spinner /> : <GoogleIcon />}
                Continuar con Google
              </button>

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
                <div className="relative flex justify-center text-xs text-gray-400">
                  <span className="px-3 bg-[var(--fondo)]">o con tu email</span>
                </div>
              </div>

          <form onSubmit={handleLogin} className="space-y-3" noValidate>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(null); }}
                onBlur={() => { if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) setError("Ingresa un email válido, como tu@email.com."); }}
                required
                autoComplete="email"
                placeholder="tu@email.com"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
              />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-sm font-medium text-gray-700">Contraseña</label>
                <Link href={guia ? "/forgot-password?guia=1" : "/forgot-password"} className="text-xs hover:underline" style={{ color: "#3DAA7A" }}>
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(null); }}
                  required
                  autoComplete="current-password"
                  placeholder="Mínimo 6 caracteres"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-12 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
                >
                  {showPassword ? "Ocultar" : "Ver"}
                </button>
              </div>
            </div>
            {/* Línea reservada para la alerta: el botón no se mueve */}
            <p className="h-4 text-xs leading-4 text-red-500 truncate" title={error ?? undefined}>{error}</p>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-white font-semibold text-sm disabled:opacity-60 flex items-center justify-center gap-2"
              style={{ backgroundColor: "#E8694A" }}
            >
              {loading ? <><Spinner /> Entrando...</> : "Iniciar sesión"}
            </button>
          </form>

          <Link href={guia ? "/signup?guia=1" : "/signup"} className="block w-full mt-3 py-3 rounded-xl text-center text-sm font-semibold text-gray-900 border border-gray-300 bg-white hover:bg-gray-50">
            Regístrate
          </Link>

          <p className="text-center mt-6">
            <Link href={guia ? "/login" : "/login?guia=1"} onClick={() => setError(null)} className="text-sm font-semibold hover:underline" style={{ color: "#3DAA7A" }}>
              {guia ? "Soy turista" : "¿Eres agencia?"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

// useSearchParams necesita Suspense para que next build pueda generar la página
export default function LoginPage() {
  return (
    <Suspense>
      <LoginByType />
    </Suspense>
  );
}
