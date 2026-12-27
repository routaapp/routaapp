"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Logo from "@/components/ui/Logo";
import { createClient } from "@/lib/supabase/client";

type AccountType = "traveler" | "provider";

function Spinner() {
  return (
    <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" opacity="0.3" />
      <path d="M3 12a9 9 0 019-9" strokeLinecap="round" />
    </svg>
  );
}

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

function validateSignupForm(
  name: string,
  email: string,
  password: string,
  confirmPassword: string
): FormErrors {
  const errors: FormErrors = {};
  if (!name.trim() || name.trim().length < 2) errors.name = "Ingresa un nombre valido (minimo 2 caracteres).";
  if (!email.trim()) {
    errors.email = "El email es requerido.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Ingresa un email valido.";
  }
  if (!password) {
    errors.password = "La contrasena es requerida.";
  } else if (password.length < 8) {
    errors.password = "La contrasena debe tener al menos 8 caracteres.";
  } else if (!/[A-Z]/.test(password) && !/[0-9]/.test(password)) {
    errors.password = "Incluye al menos una mayuscula o un numero.";
  }
  if (password !== confirmPassword) errors.confirmPassword = "Las contrasenas no coinciden.";
  return errors;
}

export default function SignupPage() {
  const router = useRouter();
  const [accountType, setAccountType] = useState<AccountType>("traveler");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function clearFieldError(field: keyof FormErrors) {
    setErrors((prev) => { const n = { ...prev }; delete n[field]; return n; });
    setGlobalError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setGlobalError(null);

    const validationErrors = validateSignupForm(name, email, password, confirmPassword);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setLoading(true);

    const supabase = createClient();

    const { data, error: authError } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          full_name: name.trim(),
          role: accountType,
        },
      },
    });

    setLoading(false);

    if (authError) {
      if (authError.message.includes("already registered")) {
        setGlobalError("Ya existe una cuenta con ese email. Intenta iniciar sesion.");
      } else {
        setGlobalError(authError.message);
      }
      return;
    }

    // Supabase no retorna error si el email ya existe — usa identities para detectarlo
    if (data.user?.identities?.length === 0) {
      setGlobalError("Ya existe una cuenta con ese email. Intenta iniciar sesion.");
      return;
    }

    // Si el email confirmation esta desactivado en Supabase, el usuario queda logueado
    if (data.session) {
      router.push(accountType === "provider" ? "/dashboard" : "/");
      router.refresh();
      return;
    }

    // Si requiere confirmacion de email
    setSuccess(true);
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "var(--fondo)" }}>
        <div className="max-w-sm w-full text-center px-6">
          <div className="text-5xl mb-4">&#128140;</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Revisa tu email</h2>
          <p className="text-gray-500 text-sm mb-6">
            Enviamos un link de confirmacion a <strong>{email}</strong>.
            Haz click en el link para activar tu cuenta.
          </p>
          <Link href="/login" className="text-sm font-semibold hover:underline" style={{ color: "#3DAA7A" }}>
            Volver al login
          </Link>
        </div>
      </div>
    );
  }

  const ErrorMsg = ({ field }: { field: keyof FormErrors }) =>
    errors[field] ? (
      <p className="text-xs text-red-500 mt-1">{errors[field]}</p>
    ) : null;

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: "var(--fondo)" }}>
      {/* Panel lateral */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12" style={{ backgroundColor: "#2B5E41" }}>
        <Link href="/"><Logo size="md" darkBg /></Link>
        <div className="text-white">
          <h2 className="text-4xl font-bold mb-4 leading-tight">
            {accountType === "traveler"
              ? "Descubre experiencias autenticas en LATAM"
              : "Llega a miles de turistas en toda LATAM"}
          </h2>
          <ul className="text-green-200 space-y-3 text-sm">
            {(accountType === "traveler"
              ? ["Guias locales verificados", "Experiencias unicas", "Pagos seguros", "Cancelacion flexible"]
              : ["Lista tus experiencias gratis", "Sin costo hasta tu primera reserva", "Dashboard para gestionar todo", "Soporte dedicado"]
            ).map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span style={{ color: "#6FCFAB" }}>&#10003;</span> {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-green-300 text-xs">2026 Routa - itsrouta.com</p>
      </div>

      {/* Formulario */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8 flex justify-center"><Logo size="md" /></div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Crear cuenta</h1>
          <p className="text-gray-400 text-sm mb-6">Unete a Routa gratis</p>

          {/* Toggle tipo de cuenta */}
          <div className="flex rounded-xl overflow-hidden border border-gray-200 mb-6">
            {(["traveler", "provider"] as AccountType[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => { setAccountType(type); setGlobalError(null); setErrors({}); }}
                className="flex-1 py-3 text-sm font-semibold transition-colors"
                style={{
                  backgroundColor: accountType === type ? "#2B5E41" : "var(--superficie)",
                  color: accountType === type ? "white" : "var(--texto-3)",
                }}
              >
                {type === "traveler" ? "Soy turista" : "Soy proveedor"}
              </button>
            ))}
          </div>

          {/* Error global */}
          {globalError && (
            <div className="mb-4 px-4 py-3 rounded-xl text-sm text-red-700 bg-red-50 border border-red-200">
              {globalError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {accountType === "provider" ? "Nombre de tu negocio" : "Nombre completo"}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => { setName(e.target.value); clearFieldError("name"); }}
                required
                autoComplete="name"
                placeholder={accountType === "provider" ? "Tours Caribe Pro" : "Tu nombre"}
                className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white ${errors.name ? "border-red-400" : "border-gray-200"}`}
              />
              <ErrorMsg field="name" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); clearFieldError("email"); }}
                required
                autoComplete="email"
                placeholder="tu@email.com"
                className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white ${errors.email ? "border-red-400" : "border-gray-200"}`}
              />
              <ErrorMsg field="email" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contrasena</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); clearFieldError("password"); }}
                  required
                  autoComplete="new-password"
                  placeholder="Minimo 8 caracteres"
                  className={`w-full border rounded-xl px-4 py-3 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white ${errors.password ? "border-red-400" : "border-gray-200"}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
                >
                  {showPassword ? "Ocultar" : "Ver"}
                </button>
              </div>
              <ErrorMsg field="password" />
              {password && !errors.password && (
                <div className="mt-1.5 flex gap-1">
                  {[password.length >= 8, /[A-Z]/.test(password), /[0-9]/.test(password)].map((ok, i) => (
                    <div key={i} className="flex-1 h-1 rounded-full" style={{ backgroundColor: ok ? "#3DAA7A" : "var(--borde)" }} />
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirmar contrasena</label>
              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); clearFieldError("confirmPassword"); }}
                required
                autoComplete="new-password"
                placeholder="Repite tu contrasena"
                className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white ${errors.confirmPassword ? "border-red-400" : "border-gray-200"}`}
              />
              <ErrorMsg field="confirmPassword" />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-white font-semibold text-sm disabled:opacity-60 flex items-center justify-center gap-2"
              style={{ backgroundColor: "#E8694A" }}
            >
              {loading ? <><Spinner /> Creando cuenta...</> : `Crear cuenta ${accountType === "provider" ? "como proveedor" : "gratis"}`}
            </button>
          </form>

          {accountType === "traveler" && (
            <div className="mt-5 rounded-xl border border-gray-200 p-4 text-center">
              <p className="text-sm font-semibold text-gray-900">¿Eres guía o tienes una agencia?</p>
              <p className="text-xs text-gray-500 mt-1">Lista tus experiencias gratis. Sin costo hasta tu primera reserva.</p>
              <div className="flex justify-center gap-4 mt-3 text-sm font-semibold">
                <button type="button" onClick={() => { setAccountType("provider"); setGlobalError(null); setErrors({}); }} style={{ color: "#E8694A" }}>
                  Registrarme como proveedor
                </button>
                <Link href="/provider/register" className="hover:underline" style={{ color: "#3DAA7A" }}>Saber más →</Link>
              </div>
            </div>
          )}

          <p className="text-center text-xs text-gray-400 mt-4">
            Al registrarte aceptas nuestros{" "}
            <Link href="/terms" className="underline">Terminos</Link>{" "}
            y{" "}
            <Link href="/privacy" className="underline">Privacidad</Link>
          </p>
          <p className="text-center text-sm text-gray-500 mt-4">
            Ya tienes cuenta?{" "}
            <Link href="/login" className="font-semibold hover:underline" style={{ color: "#3DAA7A" }}>
              Iniciar sesion
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
