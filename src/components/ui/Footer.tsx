"use client";

import Link from "next/link";
import { useRef } from "react";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import { setLang, useLang, useT } from "@/lib/lang";

const LINKS = [
  { href: "/experiences", es: "Experiencias", en: "Experiences" },
  { href: "/about", es: "Nosotros", en: "About us" },
  { href: "/provider/register", es: "¿Eres agencia?", en: "Are you an agency?" },
  { href: "/preguntas-frecuentes", es: "Preguntas frecuentes", en: "FAQ" },
  { href: "/contact", es: "Contacto", en: "Contact" },
  { href: "/terms", es: "Términos", en: "Terms" },
  { href: "/privacy", es: "Privacidad", en: "Privacy" },
];

const LANGUAGES = [
  { code: "es", name: "Español" },
  { code: "en", name: "English" },
] as const;

export default function Footer() {
  const t = useT();
  const lang = useLang();
  const dialog = useRef<HTMLDialogElement>(null);
  // En la presentación para agencias el pie invita a volver como turista
  const agencyPage = usePathname() === "/provider/register";
  const links = !agencyPage ? LINKS : LINKS.filter((l) => l.href !== "/experiences").map((l) => (l.href === "/provider/register" ? { href: "/", es: "¿Eres turista?", en: "Are you a traveler?" } : l.href === "/contact" ? { ...l, href: "/contact?soy=proveedor" } : l));

  return (
    <footer className="border-t border-gray-100">
      <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col items-center gap-5 text-sm">
        <Logo size="sm" />
        <p className="max-w-md text-center text-gray-500">
          {t("Experiencias turísticas en Latinoamérica con guías locales verificados. Reserva, paga y vive algo diferente.", "Tourism experiences across Latin America with verified local guides. Book, pay and live something different.")}
        </p>
        <nav className="flex flex-wrap justify-center gap-x-7 gap-y-2 text-gray-500">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="transition-colors hover:text-green-700">
              {t(l.es, l.en)}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          onClick={() => dialog.current?.showModal()}
          className="flex items-center gap-3 px-8 py-3.5 rounded-full border border-gray-200 text-base font-semibold text-gray-900 hover:bg-gray-50"
        >
          <span className="text-xl">🌐</span>
          {LANGUAGES.find((l) => l.code === lang)?.name}
        </button>
        <p className="text-xs text-gray-400">© {new Date().getFullYear()} Routa</p>
      </div>

      {/* Se cierra con Escape, con la X o tocando fuera */}
      <dialog
        ref={dialog}
        onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}
        className="m-auto w-[min(24rem,90vw)] rounded-3xl border border-gray-200 bg-white p-0 shadow-2xl backdrop:bg-black/60"
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">{t("Elige tu idioma", "Choose your language")}</h2>
            <button type="button" aria-label={t("Cerrar", "Close")} onClick={() => dialog.current?.close()} className="w-8 h-8 rounded-full text-gray-500">
              ✕
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                aria-pressed={lang === l.code}
                onClick={() => { setLang(l.code); dialog.current?.close(); }}
                className="flex items-center justify-between px-5 py-3.5 rounded-2xl border border-gray-200 text-gray-900 font-medium"
                style={lang === l.code ? { borderColor: "#3DAA7A" } : undefined}
              >
                {l.name}
                {lang === l.code && <span style={{ color: "#3DAA7A" }}>✓</span>}
              </button>
            ))}
          </div>
        </div>
      </dialog>
    </footer>
  );
}
