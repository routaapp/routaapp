"use client";

import { useSyncExternalStore } from "react";

export type Lang = "es" | "en";

const listeners = new Set<() => void>();

function read(): Lang {
  try {
    return localStorage.getItem("routa-lang") === "en" ? "en" : "es";
  } catch {
    return "es";
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setLang(lang: Lang) {
  try {
    localStorage.setItem("routa-lang", lang);
  } catch {}
  document.documentElement.lang = lang;
  listeners.forEach((l) => l());
}

export const useLang = () => useSyncExternalStore(subscribe, read, () => "es" as Lang);

/** const t = useT();  t("Buscar", "Search") */
export function useT() {
  const lang = useLang();
  return (es: string, en: string) => (lang === "en" ? en : es);
}

/** Para textos dentro de componentes de servidor */
export function T({ es, en }: { es: string; en: string }) {
  return <>{useT()(es, en)}</>;
}
