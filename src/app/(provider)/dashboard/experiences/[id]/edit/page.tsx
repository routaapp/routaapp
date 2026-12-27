"use client";
import { use, useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { ExperienceCategory } from "@/types/database";

const INPUT = "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white";
const SELECT = "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white";
const TEXTAREA = "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white resize-none";

const CATEGORIES: { value: ExperienceCategory; label: string }[] = [
  { value: "aventura",    label: "Aventura" },
  { value: "naturaleza",  label: "Naturaleza" },
  { value: "playa",       label: "Playa" },
  { value: "gastronomia", label: "Gastronomía" },
  { value: "cultural",    label: "Cultural" },
  { value: "ciudad",      label: "Ciudad" },
  { value: "noche",       label: "Noche" },
  { value: "otro",        label: "Otro" },
];

export default function EditExperiencePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [isActive, setIsActive] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ExperienceCategory | "">("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [durationHours, setDurationHours] = useState("");
  const [maxCapacity, setMaxCapacity] = useState("");
  const [basePrice, setBasePrice] = useState("");

  useEffect(() => {
    const supabase = createClient();
    (supabase as any)
      .from("experiences")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data, error: fetchError }: { data: any; error: any }) => {
        if (fetchError || !data) {
          setNotFound(true);
          setLoading(false);
          return;
        }
        setTitle(data.title ?? "");
        setCategory(data.category ?? "");
        setLocation(data.location ?? "");
        setDescription(data.description ?? "");
        setDurationHours(String(data.duration_hours ?? ""));
        setMaxCapacity(String(data.max_capacity ?? ""));
        setBasePrice(String(data.base_price ?? ""));
        setIsActive(data.is_active ?? false);
        setLoading(false);
      });
  }, [id]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const supabase = createClient();
    const parts = location.split(",").map(s => s.trim());
    const country = parts[1] ?? parts[0] ?? "";

    const { error: updateError } = await (supabase as any)
      .from("experiences")
      .update({
        title: title.trim(),
        category: category as ExperienceCategory,
        location: location.trim(),
        country,
        description: description.trim(),
        duration_hours: Number(durationHours),
        max_capacity: Number(maxCapacity),
        base_price: Number(basePrice),
      })
      .eq("id", id);

    setSaving(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  async function toggleActive() {
    const supabase = createClient();
    const { error: updateError } = await (supabase as any)
      .from("experiences")
      .update({ is_active: !isActive })
      .eq("id", id);
    if (!updateError) setIsActive(prev => !prev);
  }

  if (loading) return null;

  if (notFound) {
    return (
      <div className="text-center py-20">
        <p className="text-4xl mb-4">🗺️</p>
        <p className="text-gray-500 text-sm">Experiencia no encontrada.</p>
        <Link href="/dashboard/experiences" className="mt-4 inline-block text-sm font-semibold underline" style={{ color: "#3DAA7A" }}>
          Volver a mis experiencias
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center gap-3 mb-8">
        <Link href="/dashboard/experiences" className="text-gray-400 hover:text-gray-700 text-sm">← Mis experiencias</Link>
        <span className="text-gray-300">/</span>
        <span className="text-sm font-semibold text-gray-700">Editar experiencia</span>
      </div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Editar experiencia</h1>
        <button
          onClick={toggleActive}
          className="text-xs px-3 py-1.5 rounded-full font-medium transition-colors"
          style={isActive
            ? { backgroundColor: "var(--ok-bg)", color: "var(--ok)" }
            : { backgroundColor: "var(--gris-bg)", color: "var(--texto-3)" }
          }
        >
          {isActive ? "Activa — clic para pausar" : "Borrador — clic para activar"}
        </button>
      </div>

      {error && (
        <div className="mb-4 px-4 py-3 rounded-xl text-sm text-red-700 bg-red-50 border border-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="max-w-2xl space-y-5">
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
          <h2 className="font-semibold text-gray-900">Información básica</h2>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Título</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} required
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Categoría</label>
            <select value={category} onChange={e => setCategory(e.target.value as ExperienceCategory)}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white">
              {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Ubicación</label>
            <input type="text" value={location} onChange={e => setLocation(e.target.value)} placeholder="Samaná, República Dominicana"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Descripción</label>
            <textarea rows={4} value={description} onChange={e => setDescription(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white resize-none" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
          <h2 className="font-semibold text-gray-900">Detalles y precio</h2>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Duración (horas)</label>
              <input type="number" min="1" value={durationHours} onChange={e => setDurationHours(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Grupo máximo</label>
              <input type="number" min="1" value={maxCapacity} onChange={e => setMaxCapacity(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Precio (USD/persona)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                <input type="number" min="1" value={basePrice} onChange={e => setBasePrice(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl pl-8 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <button type="button" onClick={() => router.back()} className="px-6 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600">
            Cancelar
          </button>
          <div className="flex items-center gap-3">
            {saved && <span className="text-sm font-medium" style={{ color: "#3DAA7A" }}>✓ Cambios guardados</span>}
            <button type="submit" disabled={saving} className="px-8 py-2.5 rounded-xl text-white font-semibold text-sm disabled:opacity-60" style={{ backgroundColor: "#3DAA7A" }}>
              {saving ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </div>
      </form>
    </>
  );
}
