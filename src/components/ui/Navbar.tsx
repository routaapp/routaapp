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
  const [menuOpen, setMenuOpen] = useState(false);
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

        {/* User menu */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl hover:bg-gray-50 transition-colors"
              >
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                  style={{ backgroundColor: isProvider ? "#2B5E41" : "#E8694A" }}
                >
                  {getInitials(displayName)}
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-gray-900 leading-tight">
                    {displayName.split(" ")[0] || "Usuario"}
                  </p>
                  <p className="text-xs text-gray-400 leading-tight">
                    {isProvider ? t("Proveedor", "Provider") : t("Turista", "Traveler")}
                  </p>
                </div>
                <svg
                  className={`w-4 h-4 text-gray-400 transition-transform ${userMenuOpen ? "rotate-180" : ""}`}
                  fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"
                >
                  <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-lg border border-gray-100 py-2 z-50">
                  <div className="px-4 py-2 border-b border-gray-50 mb-1">
                    <p className="text-sm font-semibold text-gray-900 truncate">{displayName}</p>
                    <p className="text-xs text-gray-400 truncate">{user.email}</p>
                  </div>
                  {isProvider ? (
                    <>
                      <Link href="/dashboard" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                        <span>&#128202;</span> Dashboard
                      </Link>
                      <Link href="/dashboard/experiences" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                        <span>&#128506;</span> {t("Mis experiencias", "My experiences")}
                      </Link>
                      <Link href="/dashboard/bookings" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                        <span>&#128197;</span> {t("Reservas", "Bookings")}
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link href="/profile" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                        <span>&#128100;</span> {t("Mi perfil", "My profile")}
                      </Link>
                      <Link href="/profile/bookings" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                        <span>&#128197;</span> {t("Mis reservas", "My bookings")}
                      </Link>
                      <Link href="/profile/wishlist" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                        <span>&#129293;</span> {t("Tours guardados", "Saved tours")}
                      </Link>
                    </>
                  )}
                  <div className="border-t border-gray-50 mt-1 pt-1">
                    <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50">
                      <span>&#128682;</span> {t("Cerrar sesion", "Log out")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium px-4 py-2 rounded-lg border border-gray-200 hover:border-green-400 transition-colors">
                {t("Iniciar sesion", "Log in")}
              </Link>
              <Link href="/signup" className="text-sm font-semibold px-4 py-2 rounded-lg text-white transition-opacity hover:opacity-90" style={{ backgroundColor: "#E8694A" }}>
                {t("Registrarse", "Sign up")}
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden p-2 rounded-lg text-gray-600" onClick={() => setMenuOpen(!menuOpen)}>
          <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
            {menuOpen
              ? <path d="M6 6l12 12M18 6l-12 12" strokeLinecap="round" />
              : <><line x1="3" y1="6" x2="21" y2="6" strokeLinecap="round" /><line x1="3" y1="12" x2="21" y2="12" strokeLinecap="round" /><line x1="3" y1="18" x2="21" y2="18" strokeLinecap="round" /></>
            }
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 px-4 py-4 flex flex-col gap-2 bg-white">
          <Link href="/experiences" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-gray-700 py-2">{t("Experiencias", "Experiences")}</Link>
          <Link href="/destinations" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-gray-700 py-2">{t("Destinos", "Destinations")}</Link>
          {user ? (
            <>
              <div className="border-t border-gray-100 pt-3 mt-1 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ backgroundColor: isProvider ? "#2B5E41" : "#E8694A" }}>
                  {getInitials(displayName)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{displayName}</p>
                  <p className="text-xs text-gray-400">{isProvider ? t("Proveedor", "Provider") : t("Turista", "Traveler")}</p>
                </div>
              </div>
              {isProvider ? (
                <>
                  <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="text-sm text-gray-600 py-1.5">Dashboard</Link>
                  <Link href="/dashboard/experiences" onClick={() => setMenuOpen(false)} className="text-sm text-gray-600 py-1.5">{t("Mis experiencias", "My experiences")}</Link>
                </>
              ) : (
                <>
                  <Link href="/profile" onClick={() => setMenuOpen(false)} className="text-sm text-gray-600 py-1.5">{t("Mi perfil", "My profile")}</Link>
                  <Link href="/profile/bookings" onClick={() => setMenuOpen(false)} className="text-sm text-gray-600 py-1.5">{t("Mis reservas", "My bookings")}</Link>
                </>
              )}
              <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="text-sm text-red-500 py-1.5 text-left mt-1">
                {t("Cerrar sesion", "Log out")}
              </button>
            </>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link href="/login" onClick={() => setMenuOpen(false)} className="flex-1 text-center text-sm font-medium py-2 rounded-lg border border-gray-200">
                {t("Iniciar sesion", "Log in")}
              </Link>
              <Link href="/signup" onClick={() => setMenuOpen(false)} className="flex-1 text-center text-sm font-semibold py-2 rounded-lg text-white" style={{ backgroundColor: "#E8694A" }}>
                {t("Registrarse", "Sign up")}
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
