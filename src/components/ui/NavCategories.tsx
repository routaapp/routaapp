"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useT } from "@/lib/lang";

const CATEGORIES = [
  { emoji: "🎒", label: "Experiencias", en: "Experiences", color: "#E8694A", value: "" },
  { emoji: "🌿", label: "Naturaleza", en: "Nature", color: "#10B981", value: "naturaleza" },
  { emoji: "🌊", label: "Agua", en: "Water", color: "#06B6D4", value: "playa" },
  { emoji: "🍽️", label: "Gastronomía", en: "Food", color: "#F59E0B", value: "gastronomia" },
  { emoji: "🏛️", label: "Cultural", en: "Culture", color: "#3DAA7A", value: "cultural" },
  { emoji: "🌆", label: "Noche", en: "Nightlife", color: "#8B5CF6", value: "noche" },
];

export default function NavCategories() {
  const t = useT();
  const pathname = usePathname();
  const params = useSearchParams();
  const onSearch = pathname === "/experiences";

  // En la búsqueda se conservan país, fecha y demás; solo cambia la categoría
  function href(value: string) {
    const q = new URLSearchParams(onSearch ? params.toString() : "");
    q.delete("page");
    q.delete("category");
    if (value) q.set("category", value);
    const query = q.toString();
    return query ? `/experiences?${query}` : "/experiences";
  }

  return (
    <div className="nav-links hidden lg:flex items-center gap-2">
      {CATEGORIES.map(({ emoji, label, en, color, value }) => {
        const active = onSearch && (params.get("category") ?? "") === value;
        return (
          <Link
            key={label}
            href={href(value)}
            aria-current={active ? "page" : undefined}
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
          </Link>
        );
      })}
    </div>
  );
}
