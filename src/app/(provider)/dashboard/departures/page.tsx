"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const STATUS_STYLES: Record<string, { label: string; bg: string; color: string }> = {
  active:    { label: "Activa",     bg: "var(--ok-bg)", color: "var(--ok)" },
  full:      { label: "Llena",      bg: "var(--aviso-bg)", color: "var(--aviso)" },
  completed: { label: "Completada", bg: "var(--gris-bg)", color: "var(--texto-2)" },
  cancelled: { label: "Cancelada",  bg: "var(--error-bg)", color: "var(--error)" },
};

interface Experience {
  id: string;
  title: string;
  base_price: number;
  max_capacity: number;
}

interface Departure {
  id: string;
  experience_id: string;
  departure_date: string;
  departure_time: string | null;
  price_override: number | null;
  capacity: number | null;
  spots_taken: number;
  status: string;
  notes: string | null;
  experience_title?: string;
  effective_price?: number;
  effective_capacity?: number;
}

export default function DashboardDeparturesPage() {
  const [providerId, setProviderId] = useState<string | null>(null);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [departures, setDepartures] = useState<Departure[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Form state
  const [selectedExp, setSelectedExp] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [departureTime, setDepartureTime] = useState("");
  const [priceOverride, setPriceOverride] = useState("");
  const [capacityOverride, setCapacityOverride] = useState("");
  const [notes, setNotes] = useState("");

  const loadData = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: provider } = await (supabase as any)
      .from("providers")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (!provider) {
      setLoading(false);
      return;
    }
    setProviderId(provider.id);

    // Cargar experiencias del proveedor
    const { data: exps } = await (supabase as any)
      .from("experiences")
      .select("id, title, base_price, max_capacity")
      .eq("provider_id", provider.id)
      .eq("is_active", true)
      .order("title");

    const expList = exps ?? [];
    setExperiences(expList);

    // Cargar salidas
    const { data: deps } = await (supabase as any)
      .from("departures")
      .select("id, experience_id, departure_date, departure_time, price_override, capacity, spots_taken, status, notes")
      .eq("provider_id", provider.id)
      .order("departure_date", { ascending: true });

    const expMap: Record<string, Experience> = {};
    expList.forEach((e: Experience) => { expMap[e.id] = e; });

    const enriched: Departure[] = (deps ?? []).map((d: Departure) => ({
      ...d,
      experience_title: expMap[d.experience_id]?.title ?? "—",
      effective_price: d.price_override ?? expMap[d.experience_id]?.base_price ?? 0,
      effective_capacity: d.capacity ?? expMap[d.experience_id]?.max_capacity ?? 0,
    }));

    setDepartures(enriched);
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  async function handleAddDeparture(e: React.FormEvent) {
    e.preventDefault();
    if (!providerId || !selectedExp || !departureDate) return;

    setSubmitting(true);
    setSubmitError(null);

    const supabase = createClient();
    const { error: insertError } = await (supabase as any)
      .from("departures")
      .insert({
        provider_id: providerId,
        experience_id: selectedExp,
        departure_date: departureDate,
        departure_time: departureTime || null,
        price_override: priceOverride ? Number(priceOverride) : null,
        capacity: capacityOverride ? Number(capacityOverride) : null,
        notes: notes.trim() || null,
        spots_taken: 0,
        status: "active",
      });

    setSubmitting(false);
    if (insertError) {
      setSubmitError(insertError.message);
      return;
    }

    // Reset form
    setSelectedExp("");
    setDepartureDate("");
    setDepartureTime("");
    setPriceOverride("");
    setCapacityOverride("");
    setNotes("");
    setSubmitSuccess(true);
    setTimeout(() => setSubmitSuccess(false), 3000);

    // Reload departures
    loadData();
  }

  async function handleCancel(departureId: string) {
    const supabase = createClient();
    await (supabase as any)
      .from("departures")
      .update({ status: "cancelled" })
      .eq("id", departureId);
    loadData();
  }

  if (loading) return null;

  const upcoming = departures.filter(d => d.status === "active" || d.status === "full")
    .sort((a, b) => a.departure_date.localeCompare(b.departure_date));
  const past = departures.filter(d => d.status === "completed" || d.status === "cancelled");

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Salidas</h1>
          <p className="text-gray-400 text-sm mt-0.5">
            Activa fechas para tus tours sin tener que recrearlos cada vez
          </p>
        </div>
      </div>

      {/* Banner explicativo */}
      <div
        className="rounded-2xl p-5 mb-8 flex gap-4 items-start"
        style={{ backgroundColor: "#3DAA7A10", border: "1px solid #3DAA7A30" }}
      >
        <span className="text-2xl flex-shrink-0">💡</span>
        <div>
          <p className="font-semibold text-sm" style={{ color: "var(--verde-texto)" }}>¿Cómo funcionan las salidas?</p>
          <p className="text-sm text-gray-600 mt-1">
            Cada tour que creaste es una <strong>plantilla</strong>. Aquí programas las fechas específicas en que lo realizarás.
            Puedes reutilizar el mismo tour para múltiples fechas — con el mismo precio o uno diferente para esa salida puntual.
          </p>
        </div>
      </div>

      {/* Formulario: agregar nueva salida */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-8">
        <h2 className="font-semibold text-gray-900 mb-4">Programar nueva salida</h2>

        {experiences.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-gray-400 text-sm">Primero crea un tour en{" "}
              <Link href="/dashboard/experiences/new" className="underline font-medium" style={{ color: "#3DAA7A" }}>Mis experiencias</Link>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleAddDeparture}>
            {submitError && (
              <div className="mb-4 px-4 py-3 rounded-xl text-sm text-red-700 bg-red-50 border border-red-200">
                {submitError}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Tour *</label>
                <select
                  required
                  value={selectedExp}
                  onChange={e => setSelectedExp(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-400 bg-white"
                >
                  <option value="">Seleccionar tour...</option>
                  {experiences.map(exp => (
                    <option key={exp.id} value={exp.id}>
                      {exp.title} — ${exp.base_price}/persona
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Fecha *</label>
                <input
                  required
                  type="date"
                  value={departureDate}
                  onChange={e => setDepartureDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Hora de inicio</label>
                <input
                  type="time"
                  value={departureTime}
                  onChange={e => setDepartureTime(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-400"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                  Precio especial <span className="text-gray-300 font-normal">(vacío = precio base)</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                  <input
                    type="number"
                    min="1"
                    value={priceOverride}
                    onChange={e => setPriceOverride(e.target.value)}
                    placeholder="Ej: 55"
                    className="w-full border border-gray-200 rounded-xl pl-7 pr-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-400"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                  Cupo <span className="text-gray-300 font-normal">(vacío = cupo base)</span>
                </label>
                <input
                  type="number"
                  min="1"
                  value={capacityOverride}
                  onChange={e => setCapacityOverride(e.target.value)}
                  placeholder="Ej: 8"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">Notas internas</label>
                <input
                  type="text"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Solo visible para ti"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-green-400"
                />
              </div>
            </div>
            <div className="flex items-center justify-between mt-4">
              {submitSuccess && (
                <span className="text-sm font-medium" style={{ color: "#3DAA7A" }}>✓ Salida agregada</span>
              )}
              <button
                type="submit"
                disabled={submitting || !selectedExp || !departureDate}
                className="ml-auto px-6 py-2.5 rounded-xl text-white text-sm font-semibold flex items-center gap-2 disabled:opacity-50"
                style={{ backgroundColor: "#3DAA7A" }}
              >
                {submitting ? "Agregando..." : "+ Agregar salida"}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Próximas salidas */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm mb-6">
        <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Próximas salidas</h2>
          <span className="text-xs text-gray-400">{upcoming.length} activa{upcoming.length !== 1 ? "s" : ""}</span>
        </div>
        {upcoming.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-4xl mb-3">🗓️</p>
            <p className="text-gray-500 text-sm">No tienes salidas programadas.</p>
            <p className="text-gray-400 text-xs mt-1">Usa el formulario de arriba para agregar la primera.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 font-medium border-b border-gray-50">
                  <th className="px-6 py-3">Tour</th>
                  <th className="px-6 py-3">Fecha y hora</th>
                  <th className="px-6 py-3">Precio</th>
                  <th className="px-6 py-3">Cupo</th>
                  <th className="px-6 py-3">Estado</th>
                  <th className="px-6 py-3">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {upcoming.map(dep => {
                  const spotsLeft = (dep.effective_capacity ?? 0) - dep.spots_taken;
                  const isFull = spotsLeft <= 0;
                  const statusKey = isFull ? "full" : dep.status;
                  const s = STATUS_STYLES[statusKey] ?? STATUS_STYLES.active;
                  return (
                    <tr key={dep.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{ backgroundColor: "#6FCFAB20" }}>
                            🗺️
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 text-sm leading-tight">{dep.experience_title}</p>
                            <Link href={`/experiences/${dep.experience_id}`} className="text-xs hover:underline" style={{ color: "#3DAA7A" }}>
                              Ver página →
                            </Link>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-800">{dep.departure_date}</p>
                        {dep.departure_time && <p className="text-xs text-gray-400">{dep.departure_time} hrs</p>}
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-900">${dep.effective_price}</p>
                        {dep.price_override && <p className="text-xs text-gray-400">Precio especial</p>}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-100 rounded-full h-1.5 w-20 overflow-hidden">
                            <div className="h-full rounded-full"
                              style={{
                                width: `${Math.min(100, (dep.spots_taken / (dep.effective_capacity || 1)) * 100)}%`,
                                backgroundColor: (dep.effective_capacity ?? 0) - dep.spots_taken <= 0 ? "#E8694A" : "#3DAA7A",
                              }}
                            />
                          </div>
                          <span className="text-xs text-gray-500">{dep.spots_taken}/{dep.effective_capacity}</span>
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {(dep.effective_capacity ?? 0) - dep.spots_taken <= 0 ? "Sin cupos" : `${(dep.effective_capacity ?? 0) - dep.spots_taken} disponibles`}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ backgroundColor: s.bg, color: s.color }}>
                          {s.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button onClick={() => handleCancel(dep.id)} className="text-xs font-medium text-red-400 hover:text-red-600">
                          Cancelar
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Salidas pasadas */}
      {past.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-50">
            <h2 className="font-semibold text-gray-900">Salidas anteriores</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 font-medium border-b border-gray-50">
                  <th className="px-6 py-3">Tour</th>
                  <th className="px-6 py-3">Fecha</th>
                  <th className="px-6 py-3">Precio</th>
                  <th className="px-6 py-3">Ocupación</th>
                  <th className="px-6 py-3">Estado</th>
                </tr>
              </thead>
              <tbody>
                {past.map(dep => {
                  const s = STATUS_STYLES[dep.status] ?? STATUS_STYLES.completed;
                  return (
                    <tr key={dep.id} className="border-b border-gray-50 last:border-0 opacity-70">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="text-lg">🗺️</span>
                          <p className="text-sm text-gray-700">{dep.experience_title}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-500">{dep.departure_date}</td>
                      <td className="px-6 py-4 text-gray-600">${dep.effective_price}</td>
                      <td className="px-6 py-4 text-gray-500">{dep.spots_taken}/{dep.effective_capacity}</td>
                      <td className="px-6 py-4">
                        <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ backgroundColor: s.bg, color: s.color }}>
                          {s.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
