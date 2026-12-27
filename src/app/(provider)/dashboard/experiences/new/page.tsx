"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { ExperienceCategory } from "@/types/database";

const INPUT = "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white";
const SELECT = "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white";
const TEXTAREA = "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white resize-none";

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

export default function NewExperiencePage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Paso 1: Información básica
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ExperienceCategory | "">("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");

  // Paso 2: Detalles
  const [durationHours, setDurationHours] = useState("");
  const [maxCapacity, setMaxCapacity] = useState("");
  const [includes, setIncludes] = useState("");

  // Paso 3: Precio
  const [basePrice, setBasePrice] = useState("");

  async function handlePublish() {
    if (!basePrice || Number(basePrice) <= 0) {
      setError("El precio debe ser mayor a 0.");
      return;
    }
    setSaving(true);
    setError(null);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push("/login");
      return;
    }

    const { data: provider } = await (supabase as any)
      .from("providers")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (!provider) {
      setError("No se encontró tu perfil de proveedor.");
      setSaving(false);
      return;
    }

    // Separar ciudad y país del campo ubicación
    const parts = location.split(",").map(s => s.trim());
    const city = parts[0] ?? "";
    const country = parts[1] ?? city;

    const { error: insertError } = await (supabase as any)
      .from("experiences")
      .insert({
        provider_id: provider.id,
        title: title.trim(),
        category: category as ExperienceCategory,
        location: location.trim(),
        country,
        description: description.trim(),
        duration_hours: Number(durationHours) || 1,
        max_capacity: Number(maxCapacity) || 10,
        base_price: Number(basePrice),
        images: [],
        is_active: true,
        times_activated: 0,
      });

    setSaving(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    router.push("/dashboard/experiences");
  }

  const step1Valid = title.trim() && category && location.trim() && description.trim();
  const step2Valid = durationHours && maxCapacity;

  return (
    <>
      <div className="flex items-center gap-3 mb-8">
        <Link href="/dashboard/experiences" className="text-gray-400 hover:text-gray-700 text-sm">← Mis experiencias</Link>
        <span className="text-gray-300">/</span>
        <span className="text-sm font-semibold text-gray-700">Nueva experiencia</span>
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Crear experiencia</h1>

      {/* Indicador de pasos */}
      <div className="flex items-center gap-2 mb-8 max-w-2xl">
        {[1, 2, 3].map(n => (
          <div key={n} className="flex items-center gap-2 flex-1">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
              style={{
                backgroundColor: step >= n ? "#3DAA7A" : "var(--gris-bg)",
                color: step >= n ? "white" : "var(--texto-4)",
              }}
            >
              {n}
            </div>
            {n < 3 && (
              <div className="flex-1 h-0.5 rounded" style={{ backgroundColor: step > n ? "#3DAA7A" : "var(--borde)" }} />
            )}
          </div>
        ))}
      </div>

      <div className="max-w-2xl">
        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl text-sm text-red-700 bg-red-50 border border-red-200">
            {error}
          </div>
        )}

        {step === 1 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
            <h2 className="font-semibold text-gray-900">Información básica</h2>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Título *</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Ej: Tour nocturno por el centro histórico"
                className={INPUT}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Categoría *</label>
              <select value={category} onChange={e => setCategory(e.target.value as ExperienceCategory)} className={SELECT}>
                <option value="">Selecciona una categoría</option>
                {CATEGORIES.map(c => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Ubicación *</label>
              <input type="text" value={location} onChange={e => setLocation(e.target.value)} placeholder="Ej: Samaná, República Dominicana" className={INPUT} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Descripción *</label>
              <textarea rows={3} value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe tu experiencia..." className={TEXTAREA} />
            </div>
            <button onClick={() => step1Valid && setStep(2)} disabled={!step1Valid} className="w-full py-3 rounded-xl text-white font-semibold text-sm disabled:opacity-50" style={{ backgroundColor: "#E8694A" }}>
              Continuar →
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
            <h2 className="font-semibold text-gray-900">Detalles del tour</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Duración (horas) *</label>
                <input type="number" min="1" value={durationHours} onChange={e => setDurationHours(e.target.value)} placeholder="4" className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Grupo máximo *</label>
                <input type="number" min="1" value={maxCapacity} onChange={e => setMaxCapacity(e.target.value)} placeholder="10" className={INPUT} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">¿Qué incluye? <span className="text-gray-300 font-normal">(opcional)</span></label>
              <textarea rows={3} value={includes} onChange={e => setIncludes(e.target.value)} placeholder="Transporte, almuerzo, guía bilingüe..." className={TEXTAREA} />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 py-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-600">← Atrás</button>
              <button onClick={() => step2Valid && setStep(3)} disabled={!step2Valid} className="flex-1 py-3 rounded-xl text-white font-semibold text-sm disabled:opacity-50" style={{ backgroundColor: "#E8694A" }}>Continuar →</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
            <h2 className="font-semibold text-gray-900">Precio y publicación</h2>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Precio por persona (USD) *</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-medium">$</span>
                <input type="number" min="1" value={basePrice} onChange={e => setBasePrice(e.target.value)} placeholder="0"
                  className="w-full border border-gray-200 rounded-xl pl-8 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white" />
              </div>
              <p className="text-xs text-gray-400 mt-1">Recibirás el 85% de cada reserva.</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
              <p className="font-semibold text-gray-700 text-xs uppercase">Resumen</p>
              <div className="flex justify-between text-gray-600"><span>Tour</span><span className="font-medium text-gray-900">{title}</span></div>
              <div className="flex justify-between text-gray-600"><span>Categoría</span><span className="capitalize">{category}</span></div>
              <div className="flex justify-between text-gray-600"><span>Ubicación</span><span>{location}</span></div>
              <div className="flex justify-between text-gray-600"><span>Duración</span><span>{durationHours}h · máx {maxCapacity} personas</span></div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="flex-1 py-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-600">← Atrás</button>
              <button onClick={handlePublish} disabled={saving || !basePrice} className="flex-1 py-3 rounded-xl text-white font-semibold text-sm disabled:opacity-60" style={{ backgroundColor: "#3DAA7A" }}>
                {saving ? "Publicando..." : "Publicar experiencia"}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
