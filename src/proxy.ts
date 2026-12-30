import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { mockUser } from "@/lib/mock/client";
import { MOCK, MOCK_COOKIE } from "@/lib/mock/flag";

const isProtected = (path: string) =>
  path.startsWith("/dashboard") || path.startsWith("/profile") || path === "/login" || path === "/signup";

// Simulación: ?como=turista|agencia|nadie cambia de usuario sin escribir contraseñas
function mockProxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const como = url.searchParams.get("como");
  if (como) {
    url.searchParams.delete("como");
    const response = NextResponse.redirect(url);
    response.cookies.set(MOCK_COOKIE, como, { path: "/" });
    return response;
  }
  const user = mockUser(request.cookies.get(MOCK_COOKIE)?.value);
  const { pathname } = url;
  if (!user && (pathname.startsWith("/dashboard") || pathname.startsWith("/profile"))) {
    url.pathname = "/login";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }
  if (user && (pathname === "/login" || pathname === "/signup")) {
    url.pathname = user.user_metadata.role === "provider" ? "/dashboard" : "/";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export async function proxy(request: NextRequest) {
  if (MOCK) return mockProxy(request);
  if (!isProtected(request.nextUrl.pathname)) return NextResponse.next();
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options?: any }[]) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refrescar sesion (no usar getSession() aqui, usar getUser())
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // /dashboard/* requiere autenticacion
  if (pathname.startsWith("/dashboard")) {
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }
  }

  // /profile/* requiere autenticacion
  if (pathname.startsWith("/profile")) {
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("redirect", pathname);
      return NextResponse.redirect(url);
    }
  }

  // Si ya esta logueado, no dejar entrar a /login o /signup
  if (user && (pathname === "/login" || pathname === "/signup")) {
    const role = user.user_metadata?.role as string | undefined;
    const url = request.nextUrl.clone();
    url.pathname = role === "provider" ? "/dashboard" : "/";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
