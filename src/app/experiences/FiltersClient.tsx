"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";

const CATEGORIES = [
  { label: "Todos", value: "todos" },
  { label: "Aventura", value: "aventura" },
  { label: "Naturaleza", value: "naturaleza" },
  { label: "Playa", value: "playa" },
  { label: "Gastronomía", value: "gastronomia" },
  { label: "Cultural", value: "cultural" },
  { label: "Noche", value: "noche" },
  { label: "Ciudad", value: "ciudad" },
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

export default function FiltersClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentCategory = searchParams.get("category") ?? "todos";
  const currentMinPrice = searchParams.get("minPrice") ?? "";
  const currentMaxPrice = searchParams.get("maxPrice") ?? "";
  const currentDurations = searchParams.getAll("duration");
  const currentRating = searchParams.get("rating") ?? "";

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
        router.push(`${pathname}?${params.toString()}`);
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

  return (
    <div
      className="bg-white rounded-2xl border border-gray-100 p-5 sticky top-24 shadow-sm"
      style={{ opacity: isPending ? 0.6 : 1, transition: "opacity 0.2s" }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-900">Filtros</h3>
        {isPending && (
          <span className="text-xs" style={{ color: "#3DAA7A" }}>cargando…</span>
        )}
      </div>

      {/* Categoría */}
      <div className="mb-5">
        <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Categoría</p>
        <div className="flex flex-col gap-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => updateParams({ category: cat.value })}
              className="text-left text-sm px-3 py-2 rounded-lg hover:bg-gray-50 capitalize transition-colors"
              style={
                currentCategory === cat.value
                  ? { color: "var(--verde-texto)", fontWeight: 600, backgroundColor: "#3DAA7A15" }
                  : { color: "var(--texto-3)" }
              }
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Precio */}
      <form onSubmit={handleApply} data-price-form className="mb-5">
        <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Precio (USD)</p>
        <div className="flex gap-2">
          <input
            type="number"
            name="minPrice"
            placeholder="Min"
            defaultValue={currentMinPrice}
            min={0}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-400"
          />
          <input
            type="number"
            name="maxPrice"
            placeholder="Max"
            defaultValue={currentMaxPrice}
            min={0}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-400"
          />
        </div>
        {/* Botón oculto para submit con Enter */}
        <button type="submit" className="hidden" />
      </form>

      {/* Duración */}
      <div className="mb-5">
        <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Duración</p>
        {DURATION_OPTIONS.map((opt) => (
          <label key={opt.value} className="flex items-center gap-2 py-1.5 cursor-pointer">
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
        <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Rating mínimo</p>
        {RATING_OPTIONS.map((opt) => (
          <label key={opt.value} className="flex items-center gap-2 py-1.5 cursor-pointer">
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

      {/* Aplicar precio */}
      <button
        type="button"
        onClick={() => {
          const form = document.querySelector<HTMLFormElement>("[data-price-form]");
          form?.requestSubmit();
        }}
        className="w-full py-2.5 rounded-xl text-sm font-semibold text-white"
        style={{ backgroundColor: "#3DAA7A" }}
      >
        Aplicar precio
      </button>

      {/* Limpiar todos */}
      {(currentCategory !== "todos" || currentMinPrice || currentMaxPrice || currentDurations.length > 0 || currentRating) && (
        <button
          onClick={() =>
            updateParams({
              category: null, minPrice: null, maxPrice: null,
              duration: null, rating: null,
            })
          }
          className="w-full mt-2 py-2 rounded-xl text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors"
        >
          Limpiar filtros
        </button>
      )}
    </div>
  );
}
