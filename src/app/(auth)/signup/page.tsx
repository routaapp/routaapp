"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Logo from "@/components/ui/Logo";
import BackHome from "@/components/ui/BackHome";
import PasswordRules, { PasswordMatch } from "@/components/ui/PasswordRules";
import { createClient } from "@/lib/supabase/client";
import { EMAIL, passwordError } from "@/lib/validations";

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
  confirmEmail?: string;
  password?: string;
  confirmPassword?: string;
}

type Field = keyof FormErrors;

// El nombre de persona solo lleva letras; el de negocio admite números, pero no puede ser solo números
function validateName(value: string, guia: boolean): string | undefined {
  const name = value.trim();
  if (!name) return guia ? "Escribe el nombre de tu negocio." : "Escribe tu nombre.";
  if ((name.match(/\p{L}/gu)?.length ?? 0) < 2) return "El nombre debe tener letras, no solo números o símbolos.";
  if (guia) return /^[\p{L}\p{M}\d\s.,&'-]+$/u.test(name) ? undefined : "No uses caracteres especiales (solo . , & ' -).";
  return /^[\p{L}\p{M}\s'-]+$/u.test(name) ? undefined : "Tu nombre no puede llevar números ni caracteres especiales.";
}

function validateSignupForm(
  values: { name: string; email: string; confirmEmail: string; password: string; confirmPassword: string },
  guia: boolean
): FormErrors {
  const { name, email, confirmEmail, password, confirmPassword } = values;
  const errors: FormErrors = {};

  const nameError = validateName(name, guia);
  if (nameError) errors.name = nameError;

  if (!email.trim()) errors.email = "El email es requerido.";
  else if (!EMAIL.test(email.trim())) errors.email = "Ingresa un email válido, como tu@email.com.";

  if (!confirmEmail.trim()) errors.confirmEmail = "Confirma tu email.";
  else if (confirmEmail.trim().toLowerCase() !== email.trim().toLowerCase()) errors.confirmEmail = "Los emails no coinciden.";

  const passwordIssue = passwordError(password);
  if (passwordIssue) errors.password = passwordIssue;

  if (!confirmPassword) errors.confirmPassword = "Confirma tu contraseña.";
  else if (password !== confirmPassword) errors.confirmPassword = "Las contraseñas no coinciden.";

  return errors;
}

// El key reinicia el formulario (valores y alertas) al cambiar entre turista y guía
function SignupByType() {
  const guia = useSearchParams().get("guia") === "1";
  return <SignupForm key={guia ? "guia" : "turista"} />;
}

function SignupForm() {
  const router = useRouter();
  // ?guia=1 registra guías y agencias; sin eso, turistas
  const guia = useSearchParams().get("guia") === "1";
  const accountType: AccountType = guia ? "provider" : "traveler";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [confirmEmail, setConfirmEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  // Un campo muestra su error cuando ya saliste de él (o al enviar)
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const allErrors = validateSignupForm({ name, email, confirmEmail, password, confirmPassword }, guia);
  const errors: FormErrors = {};
  (Object.keys(allErrors) as Field[]).forEach((f) => { if (touched[f]) errors[f] = allErrors[f]; });

  function touch(field: Field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setGlobalError(null);

    setTouched({ name: true, email: true, confirmEmail: true, password: true, confirmPassword: true });
    if (Object.keys(allErrors).length > 0) return;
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

  const ErrorMsg = ({ field }: { field: keyof FormErrors }) => (
    <p className="h-4 mt-1 text-xs leading-4 text-red-500 truncate" title={errors[field]}>{errors[field]}</p>
  );

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: "var(--fondo)" }}>
      {/* Panel lateral */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 sticky top-0 h-screen" style={{ backgroundColor: "#2B5E41" }}>
        <Link href="/"><Logo size="md" darkBg /></Link>
        <div className="text-white">
          <p className="text-6xl font-extrabold mb-8 leading-none" style={{ color: "#6FCFAB" }}>{guia ? "Guías y agencias" : "Turista"}</p>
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
      <div className="relative flex-1 flex items-center justify-center px-6 py-16">
        <BackHome />
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8 flex justify-center"><Logo size="md" /></div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">{guia ? "Regístrate como guía o agencia" : "Regístrate"}</h1>
          <p className="text-gray-400 text-sm mb-6">{guia ? "Publica tus experiencias gratis." : "Únete a Routa gratis."}</p>

          {/* Error global */}
          {globalError && (
            <div className="mb-4 px-4 py-3 rounded-xl text-sm text-red-700 bg-red-50 border border-red-200">
              {globalError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-1" noValidate>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {accountType === "provider" ? "Nombre de tu negocio" : "Nombre completo"}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => { setName(e.target.value); setGlobalError(null); }}
                onBlur={() => touch("name")}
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
                onChange={(e) => { setEmail(e.target.value); setGlobalError(null); }}
                onBlur={() => touch("email")}
                required
                autoComplete="email"
                placeholder="tu@email.com"
                className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white ${errors.email ? "border-red-400" : "border-gray-200"}`}
              />
              <ErrorMsg field="email" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirmar email</label>
              <input
                type="email"
                value={confirmEmail}
                onChange={(e) => { setConfirmEmail(e.target.value); setGlobalError(null); }}
                onBlur={() => touch("confirmEmail")}
                required
                autoComplete="off"
                placeholder="Repite tu email"
                className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white ${errors.confirmEmail ? "border-red-400" : "border-gray-200"}`}
              />
              <ErrorMsg field="confirmEmail" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setGlobalError(null); }}
                onBlur={() => touch("password")}
                  required
                  autoComplete="new-password"
                  placeholder="Mínimo 8 caracteres"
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
              <PasswordRules password={password} warn={!!errors.password} />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirmar contraseña</label>
              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); setGlobalError(null); }}
                onBlur={() => touch("confirmPassword")}
                required
                autoComplete="new-password"
                placeholder="Repite tu contraseña"
                className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white ${errors.confirmPassword ? "border-red-400" : "border-gray-200"}`}
              />
              <PasswordMatch password={password} confirm={confirmPassword} warn={!!errors.confirmPassword} />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-white font-semibold text-sm disabled:opacity-60 flex items-center justify-center gap-2"
              style={{ backgroundColor: "#E8694A" }}
            >
              {loading ? <><Spinner /> Registrando...</> : "Regístrate"}
            </button>
          </form>

          <p className="text-center text-xs text-gray-400 mt-4">
            Al registrarte aceptas nuestros{" "}
            <Link href="/terms" className="underline">Términos</Link>{" "}
            y{" "}
            <Link href="/privacy" className="underline">Privacidad</Link>
          </p>
          <p className="text-center text-sm text-gray-500 mt-4">
            Ya tienes cuenta?{" "}
            <Link href={guia ? "/login?guia=1" : "/login"} className="font-semibold hover:underline" style={{ color: "#3DAA7A" }}>
              Iniciar sesión
            </Link>
          </p>
          <p className="text-center mt-3">
            <Link href={guia ? "/signup" : "/signup?guia=1"} onClick={() => { setGlobalError(null); setTouched({}); }} className="text-sm font-semibold hover:underline" style={{ color: "#3DAA7A" }}>
              {guia ? "Soy turista" : "¿Eres agencia?"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

// useSearchParams necesita Suspense para que next build pueda generar la página
export default function SignupPage() {
  return (
    <Suspense>
      <SignupByType />
    </Suspense>
  );
}
