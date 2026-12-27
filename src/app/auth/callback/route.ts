/**
 * GET /auth/callback
 * Maneja el redirect de OAuth (Google, etc.) despues de autenticacion exitosa.
 * Supabase intercambia el code por una sesion y redirige al usuario.
 */
import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code  = searchParams.get("code");
  const next  = searchParams.get("next") ?? "/";
  const error = searchParams.get("error");

  if (error) {
    console.error("[auth/callback] OAuth error:", error, searchParams.get("error_description"));
    return NextResponse.redirect(`${origin}/login?error=oauth_error`);
  }

  if (code) {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll()        { return cookieStore.getAll(); },
          setAll(list: { name: string; value: string; options?: any }[]) { list.forEach(({ name, value, options }) => cookieStore.set(name, value, options)); },
        },
      }
    );

    const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

    if (!exchangeError && data.user) {
      const role = data.user.user_metadata?.role as string | undefined;
      // Si hay un `next` explícito (ej: /reset-password), respetarlo siempre
      const redirectTo = next !== "/" ? next : (role === "provider" ? "/dashboard" : "/");
      return NextResponse.redirect(`${origin}${redirectTo}`);
    }

    console.error("[auth/callback] exchangeCodeForSession error:", exchangeError);
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_error`);
}
