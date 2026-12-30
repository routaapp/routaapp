"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import GreenSelect from "@/components/ui/GreenSelect";
import { MOCK_EXPERIENCES } from "@/lib/mock-experiences";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";

const CATEGORIES = [
  { label: "Todas", value: "todos", emoji: "✨" },
  { label: "Naturaleza", value: "naturaleza", emoji: "🌿" },
  { label: "Agua", value: "playa", emoji: "🌊" },
  { label: "Gastronomía", value: "gastronomia", emoji: "🍽️" },
  { label: "Cultural", value: "cultural", emoji: "🏛️" },
  { label: "Noche", value: "noche", emoji: "🌆" },
];

const DURATION_OPTIONS = [
  { label: "Menos de 3h", value: "lt3" },
  { label: "3 – 8h", value: "3a8" },
  { label: "Día completo", value: "full" },
  { label: "Multi-día", value: "multi" },
];

const RATING_OPTIONS = [
  { label: "⭐⭐⭐⭐⭐  5.0", value: "5" },
  { label: "⭐⭐⭐⭐  4.0+", value: "4" },
  { label: "⭐⭐⭐  3.0+", value: "3" },
];

const OPEN_FILTERS = "routa:abrir-filtros";

const SORT_OPTIONS = [
  { label: "Más populares", value: "popular" },
  { label: "Más recientes", value: "newest" },
  { label: "Menor precio", value: "price_asc" },
  { label: "Mayor precio", value: "price_desc" },
];

const openFilters = () => window.dispatchEvent(new Event(OPEN_FILTERS));

// Barra compacta para pantallas chicas: buscador en píldora e ícono de filtros
export function MobileSearchBar() {
  const params = useSearchParams();
  const count = [
    params.get("country"), params.get("date"), params.get("people"), params.get("category"),
    params.get("minPrice") || params.get("maxPrice"), params.get("duration"), params.get("rating"),
  ].filter((v) => v && v !== "todos").length;

  return (
    <div className="lg:hidden flex items-center gap-2 mb-4">
      <form method="GET" action="/experiences" className="flex-1 min-w-0 bg-white border border-gray-200 rounded-full shadow-md pl-5 pr-1.5 py-1.5 flex items-center gap-2">
        {Array.from(params.entries())
          .filter(([key]) => key !== "search" && key !== "page")
          .map(([key, value]) => <input key={`${key}-${value}`} type="hidden" name={key} value={value} />)}
        <input
          type="search"
          name="search"
          enterKeyHint="search"
          aria-label="Buscar experiencia"
          defaultValue={params.get("search") ?? ""}
          placeholder="Buscar experiencias"
          className="flex-1 min-w-0 bg-transparent text-sm font-semibold text-gray-900 focus:outline-none"
        />
        <button type="submit" aria-label="Buscar" className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-white text-lg" style={{ backgroundColor: "#3DAA7A" }}>→</button>
      </form>
      <button type="button" onClick={openFilters} aria-label="Filtros" className="relative flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-gray-800">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
          <circle cx="16" cy="7" r="2.5" />
          <circle cx="8" cy="17" r="2.5" />
        </svg>
        {count > 0 && (
          <span className="absolute top-0 right-0 w-4 h-4 rounded-full text-[10px] font-bold text-white flex items-center justify-center" style={{ backgroundColor: "#2B5E41" }}>{count}</span>
        )}
      </button>
    </div>
  );
}

export default function FiltersClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const [categoryOpen, setCategoryOpen] = useState(true);
  // En celular los filtros van en un panel que sube desde abajo
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    const open = () => setSheetOpen(true);
    window.addEventListener(OPEN_FILTERS, open);
    return () => window.removeEventListener(OPEN_FILTERS, open);
  }, []);


  const currentCategory = searchParams.get("category") ?? "todos";
  const currentMinPrice = searchParams.get("minPrice") ?? "";
  const currentMaxPrice = searchParams.get("maxPrice") ?? "";
  const currentDurations = searchParams.getAll("duration");
  const currentRating = searchParams.get("rating") ?? "";

  const currentDate = searchParams.get("date") ?? "";
  const currentCountry = searchParams.get("country") ?? "";
  const currentCity = searchParams.get("city") ?? "";
  // Solo países y ciudades donde hay experiencias
  const countries = [...new Set(MOCK_EXPERIENCES.map((e) => e.country))];
  const cities = [...new Set(MOCK_EXPERIENCES.filter((e) => e.country === currentCountry).map((e) => e.location))].sort();
  const currentPeople = searchParams.get("people") ?? "";
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Santo_Domingo" });
  const dateRef = useRef<HTMLInputElement>(null);
  const peopleRef = useRef<HTMLInputElement>(null);
  const priceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const updateParams = useCallback(
    (updates: Record<string, string | string[] | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      // Siempre resetear a página 1 cuando cambian los filtros
      params.delete("page");

      for (const [key, value] of Object.entries(updates)) {
        params.delete(key);
        if (value === null) continue;
        if (Array.isArray(value)) {
          value.forEach((v) => params.append(key, v));
        } else if (value !== "") {
          params.set(key, value);
        }
      }

      startTransition(() => {
        // Sin saltar arriba ni atenuar el panel: al marcar un filtro nada debe pestañear
        router.push(`${pathname}?${params.toString()}`, { scroll: false });
      });
    },
    [router, pathname, searchParams]
  );

  const toggleDuration = (value: string) => {
    const next = currentDurations.includes(value)
      ? currentDurations.filter((d) => d !== value)
      : [...currentDurations, value];
    updateParams({ duration: next });
  };

  const handleApply = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const minPrice = (form.elements.namedItem("minPrice") as HTMLInputElement).value;
    const maxPrice = (form.elements.namedItem("maxPrice") as HTMLInputElement).value;
    updateParams({ minPrice, maxPrice });
  };


  const hasFilters = Boolean(
    currentCategory !== "todos" || currentMinPrice || currentMaxPrice || currentDurations.length || currentRating ||
    currentDate || currentPeople || currentCountry,
  );

  const clearAll = () => {
    clearTimeout(priceTimer.current);
    if (dateRef.current) dateRef.current.value = today;
    if (peopleRef.current) peopleRef.current.value = "";
    document.querySelectorAll<HTMLInputElement>("[data-price-form] input").forEach((i) => (i.value = ""));
    updateParams({
      category: null, minPrice: null, maxPrice: null,
      duration: null, rating: null, date: null, people: null, country: null, city: null,
    });
  };

  return (
    <>
    {sheetOpen && <div className="lg:hidden fixed inset-0 z-[55] bg-black/40" onClick={() => setSheetOpen(false)} />}
    <div
      className={`bg-white border border-gray-100 p-5 shadow-sm ${sheetOpen ? "fixed inset-x-0 bottom-0 z-[60] max-h-[92vh] overflow-y-auto overscroll-contain rounded-t-2xl" : "hidden rounded-2xl"} lg:block lg:static lg:z-auto lg:max-h-none lg:overflow-visible lg:rounded-2xl`}
    >
      <div className="relative flex items-center justify-center lg:justify-between mb-4 pb-3 lg:pb-0 border-b border-gray-200 lg:border-0">
        <h3 className="font-semibold text-gray-900">Filtros</h3>
        {/* En pantalla grande limpia todo; en chica la X cierra el panel */}
        <button type="button" onClick={clearAll} disabled={!hasFilters} className="hidden lg:flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-xs font-semibold text-[#DC2626] bg-[#DC26261A] cursor-pointer hover:bg-[#DC262640] hover:text-[#991B1B] disabled:text-gray-400 disabled:bg-transparent disabled:opacity-60 disabled:cursor-default transition-colors">Limpiar filtros <span aria-hidden="true">✕</span></button>
        <button type="button" onClick={() => setSheetOpen(false)} aria-label="Cerrar filtros" className="lg:hidden absolute right-0 top-0 text-xl leading-none text-gray-700 px-2">✕</button>
      </div>

      {/* Ubicación */}
      <div className="mb-5">
        <p className="text-xs font-semibold text-[var(--verde-texto)] uppercase mb-2">Ubicación</p>
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
          <GreenSelect
            label="País"
            flags
            value={currentCountry}
            placeholder="Todos los países"
            options={countries}
            onChange={(country) => updateParams({ country, city: null })}
          />
          <GreenSelect
            label="Ciudad"
            value={currentCity}
            placeholder={currentCountry ? "Todas las ciudades" : "Ciudad"}
            options={cities}
            disabled={!currentCountry}
            onChange={(city) => updateParams({ city })}
          />
        </div>
      </div>

      {/* Orden (en pantalla grande está junto al buscador) */}
      <div className="lg:hidden mb-5 pb-5 border-b border-gray-200">
        <p className="text-xs font-semibold text-[var(--verde-texto)] uppercase mb-2">Ordenar por</p>
        <div className="grid grid-cols-2 gap-1 rounded-2xl border border-gray-200 p-1">
          {SORT_OPTIONS.map((opt) => {
            const active = (searchParams.get("sort") ?? "popular") === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => updateParams({ sort: opt.value })}
                className="rounded-xl py-2.5 text-sm cursor-pointer hover:bg-[#3DAA7A26] transition-colors"
                style={active ? { color: "var(--verde-texto)", fontWeight: 600, backgroundColor: "#3DAA7A4D" } : { color: "var(--texto-3)" }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Fecha */}
      <div className="mb-5">
        <label htmlFor="f-date" className="block text-xs font-semibold text-[var(--verde-texto)] uppercase mb-2">Fecha</label>
        <input
          id="f-date"
          ref={dateRef}
          type="date"
          min={today}
          defaultValue={currentDate || today}
          // Al escribir la fecha a mano llegan valores a medias: solo se aplica una válida
          onChange={(e) => { const v = e.target.value; if (!v || v >= today) updateParams({ date: v }); }}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm hover:border-[#3DAA7A] focus:outline-none focus:border-green-400"
        />
      </div>

      {/* Personas */}
      <div className="mb-5">
        <label htmlFor="f-people" className="block text-xs font-semibold text-[var(--verde-texto)] uppercase mb-2">Personas</label>
        <input
          id="f-people"
          ref={peopleRef}
          type="number"
          min={1}
          max={50}
          placeholder="¿Cuántos?"
          defaultValue={currentPeople}
          onChange={(e) => updateParams({ people: e.target.value })}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm hover:border-[#3DAA7A] focus:outline-none focus:border-green-400"
        />
      </div>

      {/* Categoría */}
      <div className="mb-5">
        <button
          type="button"
          onClick={() => setCategoryOpen((open) => !open)}
          aria-expanded={categoryOpen}
          className="w-full flex items-center justify-between text-xs font-semibold text-[var(--verde-texto)] uppercase mb-2 cursor-pointer"
        >
          Categoría
          <svg
            width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
            className={`transition-transform ${categoryOpen ? "rotate-180" : ""}`}
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        <div className={categoryOpen ? "grid grid-cols-3 lg:flex lg:flex-col gap-2 lg:gap-1" : "hidden"}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => updateParams({ category: cat.value })}
              className="text-center lg:text-left text-sm px-1 lg:px-3 py-3 lg:py-2 rounded-xl lg:rounded-lg border border-gray-200 lg:border-0 hover:bg-[#3DAA7A26] capitalize cursor-pointer transition-colors"
              style={
                currentCategory === cat.value
                  ? { color: "var(--verde-texto)", fontWeight: 600, backgroundColor: "#3DAA7A4D" }
                  : { color: "var(--texto-3)" }
              }
            >
              <span className="block lg:hidden text-2xl mb-1" aria-hidden="true">{cat.emoji}</span>
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Precio */}
      <form
        onSubmit={handleApply}
        // Sin botón: el precio se aplica solo al dejar de escribir
        onChange={(e) => {
          const form = e.currentTarget;
          clearTimeout(priceTimer.current);
          priceTimer.current = setTimeout(() => form.requestSubmit(), 700);
        }}
        data-price-form className="mb-5">
        <p className="text-xs font-semibold text-[var(--verde-texto)] uppercase mb-2">Precio (USD)</p>
        <div className="flex gap-2">
          <input
            type="number"
            name="minPrice"
            placeholder="Min"
            defaultValue={currentMinPrice}
            min={0}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm hover:border-[#3DAA7A] focus:outline-none focus:border-green-400"
          />
          <input
            type="number"
            name="maxPrice"
            placeholder="Max"
            defaultValue={currentMaxPrice}
            min={0}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm hover:border-[#3DAA7A] focus:outline-none focus:border-green-400"
          />
        </div>
        {/* Botón oculto para submit con Enter */}
        <button type="submit" className="hidden" />
      </form>

      {/* Duración */}
      <div className="mb-5">
        <p className="text-xs font-semibold text-[var(--verde-texto)] uppercase mb-2">Duración</p>
        {DURATION_OPTIONS.map((opt) => (
          <label key={opt.value} className="flex items-center gap-2 py-1.5 px-2 -mx-2 rounded-lg cursor-pointer hover:bg-[#3DAA7A26] transition-colors">
            <input
              type="checkbox"
              checked={currentDurations.includes(opt.value)}
              onChange={() => toggleDuration(opt.value)}
              className="rounded accent-green-600"
            />
            <span className="text-sm text-gray-600">{opt.label}</span>
          </label>
        ))}
      </div>

      {/* Rating mínimo */}
      <div className="mb-5">
        <p className="text-xs font-semibold text-[var(--verde-texto)] uppercase mb-2">Rating mínimo</p>
        {RATING_OPTIONS.map((opt) => (
          <label key={opt.value} className="flex items-center gap-2 py-1.5 px-2 -mx-2 rounded-lg cursor-pointer hover:bg-[#3DAA7A26] transition-colors">
            <input
              type="radio"
              name="rating"
              value={opt.value}
              checked={currentRating === opt.value}
              onChange={() => updateParams({ rating: opt.value })}
              className="accent-green-600"
            />
            <span className="text-sm text-gray-600">{opt.label}</span>
          </label>
        ))}
        {currentRating && (
          <button
            onClick={() => updateParams({ rating: null })}
            className="text-xs mt-1 hover:underline"
            style={{ color: "#E8694A" }}
          >
            Limpiar rating
          </button>
        )}
      </div>



      <div className="lg:hidden sticky bottom-0 mt-3 flex gap-2 bg-white pt-2">
        <button type="button" onClick={clearAll} disabled={!hasFilters} className="px-4 py-3 rounded-xl text-sm font-semibold whitespace-nowrap text-[#DC2626] bg-[#DC26261A] cursor-pointer hover:bg-[#DC262640] hover:text-[#991B1B] disabled:text-gray-400 disabled:bg-transparent disabled:opacity-60 disabled:cursor-default transition-colors">Limpiar filtros ✕</button>
        <button
          type="button"
          onClick={() => {
            // El precio se escribe a mano: se aplica aquí junto con el cierre
            clearTimeout(priceTimer.current);
            document.querySelector<HTMLFormElement>("[data-price-form]")?.requestSubmit();
            setSheetOpen(false);
          }}
          className="flex-1 py-3 rounded-xl text-sm font-semibold text-white shadow-lg"
          style={{ backgroundColor: "#3DAA7A" }}
        >
          Aplicar filtros
        </button>
      </div>
    </div>
    </>
  );
}
