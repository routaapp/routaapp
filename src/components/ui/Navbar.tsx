"use client";

import Link from "next/link";
import Logo from "./Logo";
import { useT } from "@/lib/lang";
import { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

const CATEGORIES = [
  { emoji: "🎒", label: "Experiencias", en: "Experiences", color: "#E8694A" },
  { emoji: "🌿", label: "Naturaleza", en: "Nature", color: "#10B981" },
  { emoji: "🌊", label: "Agua", en: "Water", color: "#06B6D4" },
  { emoji: "🍽️", label: "Gastronomía", en: "Food", color: "#F59E0B" },
  { emoji: "🏛️", label: "Cultural", en: "Culture", color: "#3DAA7A" },
  { emoji: "🌆", label: "Noche", en: "Nightlife", color: "#8B5CF6" },
];

export default function Navbar() {
  const t = useT();
  const [category, setCategory] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const supabase = createClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  // Re-verificar sesion en cada navegacion (cubre back/forward del browser)
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
  }, [pathname]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
    setUserMenuOpen(false);
    router.push("/");
    router.refresh();
  }

  const role = user?.user_metadata?.role as string | undefined;
  const displayName: string = user?.user_metadata?.full_name ?? user?.email ?? "";
  const isProvider = role === "provider";

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-20">
        <Link href="/" className="flex-shrink-0"><Logo size="sm" /></Link>

        {/* Categorías: de prueba, para ver cómo se ven; todavía no filtran */}
        <div className="nav-links hidden lg:flex items-center gap-2">
          {CATEGORIES.map(({ emoji, label, en, color }) => {
            const active = category === label;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(active ? "" : label)}
                className="group h-20 px-2.5 flex flex-col items-center justify-center gap-1 border-b-[3px] text-[13px] font-bold text-gray-700"
                style={{ borderColor: active ? color : "transparent" }}
              >
                <span
                  className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-110 group-hover:-rotate-6"
                  style={{ backgroundColor: `${color}${active ? "45" : "22"}` }}
                >
                  {emoji}
                </span>
                {t(label, en)}
              </button>
            );
          })}
        </div>

        {/* Acceso y menú */}
        <div className="flex items-center gap-2" ref={userMenuRef}>
          {!user && (
            <>
              <Link href="/login?guia=1" className="hidden sm:block text-sm font-semibold text-gray-900 px-3 py-2 rounded-full hover:bg-gray-100">
                {t("¿Eres guía?", "Are you a guide?")}
              </Link>
              <Link href="/login" aria-label={t("Iniciar sesión o registrarse", "Log in or sign up")} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-800">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="10" r="3" /><path d="M6.5 18.5c1.2-2.4 3.2-3.5 5.5-3.5s4.3 1.1 5.5 3.5" strokeLinecap="round" /></svg>
              </Link>
            </>
          )}
          <div className="relative">
            <button
              type="button"
              aria-label="Menú"
              aria-expanded={userMenuOpen}
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="h-10 min-w-10 px-2.5 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center gap-2 text-gray-800"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M2 4h14M2 9h14M2 14h14" /></svg>
              {user && (
                <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ backgroundColor: isProvider ? "#2B5E41" : "#E8694A" }}>
                  {getInitials(displayName)}
                </span>
              )}
            </button>

            {userMenuOpen && (
              <div onClick={() => setUserMenuOpen(false)} className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 text-sm text-gray-800">
                {user && (
                  <>
                    <div className="px-5 py-2">
                      <p className="font-semibold truncate">{displayName}</p>
                      <p className="text-xs text-gray-400 truncate">{user.email}</p>
                    </div>
                    {(isProvider
                      ? [["/dashboard", t("Dashboard", "Dashboard")], ["/dashboard/experiences", t("Mis experiencias", "My experiences")], ["/dashboard/bookings", t("Reservas", "Bookings")]]
                      : [["/profile", t("Mi perfil", "My profile")], ["/profile/bookings", t("Mis reservas", "My bookings")], ["/profile/wishlist", t("Tours guardados", "Saved tours")]]
                    ).map(([href, label]) => (
                      <Link key={href} href={href} className="block px-5 py-2.5 hover:bg-gray-50">{label}</Link>
                    ))}
                    <hr className="my-2 mx-5 border-gray-200" />
                  </>
                )}
                <Link href="/experiences" className="block px-5 py-2.5 hover:bg-gray-50">{t("Experiencias", "Experiences")}</Link>
                <Link href="/contact" className="block px-5 py-2.5 hover:bg-gray-50">{t("Centro de ayuda", "Help center")}</Link>
                <hr className="my-2 mx-5 border-gray-200" />
                {user ? (
                  <button onClick={handleLogout} className="w-full text-left px-5 py-2.5 text-red-500 hover:bg-red-50">{t("Cerrar sesión", "Log out")}</button>
                ) : (
                  <>
                    <Link href="/login?guia=1" className="block px-5 py-2.5 hover:bg-gray-50">
                      <p className="font-semibold">{t("¿Eres guía?", "Are you a guide?")}</p>
                      <p className="text-gray-500">{t("Publica tus experiencias y genera ingresos.", "List your experiences and earn.")}</p>
                    </Link>
                    <hr className="my-2 mx-5 border-gray-200" />
                    <Link href="/login" className="block px-5 py-2.5 hover:bg-gray-50">{t("Iniciar sesión o registrarse", "Log in or sign up")}</Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
