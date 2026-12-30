"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export type Booking = {
  id: string;
  status: "confirmed" | "pending" | "completed" | "cancelled";
  total_amount: number;
  participants: number;
  created_at: string;
  departures: { departure_date: string } | null;
  experiences: { title: string; location: string; images?: string[] | null } | null;
};

const STATUS = {
  confirmed: { label: "Confirmada", bg: "var(--ok-bg)", color: "var(--ok)" },
  pending: { label: "Pendiente", bg: "var(--aviso-bg)", color: "var(--aviso)" },
  completed: { label: "Completada", bg: "#fff", color: "#111827" },
  cancelled: { label: "Cancelada", bg: "var(--error-bg)", color: "var(--error)" },
};

function countdown(date: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((new Date(`${date}T00:00:00`).getTime() - today.getTime()) / 86400000);
  if (days < 0) return null;
  return days === 0 ? "¡Es hoy! 🎉" : days === 1 ? "¡Es mañana! 🎒" : `Faltan ${days} días ⏳`;
}

const FILTERS = [
  { id: "todas", label: "Todas", color: "#3DAA7A", text: "#fff", match: () => true },
  { id: "proximas", label: "Próximas", color: "#FACC15", text: "#422006", match: (s: Booking["status"]) => s === "confirmed" || s === "pending" },
  { id: "completadas", label: "Completadas", color: "#fff", text: "#111827", line: "#6B7280", match: (s: Booking["status"]) => s === "completed" },
  { id: "canceladas", label: "Canceladas", color: "#DC2626", text: "#fff", match: (s: Booking["status"]) => s === "cancelled" },
];
const PAGE = 6;
const rank = (b: Booking) => (b.status === "completed" ? 1 : b.status === "cancelled" ? 2 : 0);
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
// Filtro y búsqueda se recuerdan al volver de una reserva
const recall = (key: string, fallback: string) => (typeof window === "undefined" ? fallback : sessionStorage.getItem(key) ?? fallback);

const dateOf = (b: Booking) => b.departures?.departure_date ?? "";

export default function BookingsTab({ bookings }: { bookings: Booking[] }) {
  const [filter, setFilter] = useState(() => recall("routa:filtro", "todas"));
  const [search, setSearch] = useState(() => recall("routa:busqueda", ""));
  const [limit, setLimit] = useState(PAGE);

  useEffect(() => {
    sessionStorage.setItem("routa:filtro", filter);
    sessionStorage.setItem("routa:busqueda", search);
  }, [filter, search]);

  const active = FILTERS.find((f) => f.id === filter)!;
  const needle = plain(search.trim());
  const found = bookings
    .filter((b) => active.match(b.status) && plain(`${b.experiences?.title} ${b.experiences?.location}`).includes(needle))
    // En «Todas»: próximas, completadas y canceladas, en ese orden.
    // Las próximas, la más cercana primero; el resto, la más reciente primero.
    .sort((a, b) => rank(a) - rank(b) || (rank(a) === 0 ? dateOf(a).localeCompare(dateOf(b)) : dateOf(b).localeCompare(dateOf(a))));

  return (
    <div className="space-y-4">
      <div className="sticky top-[81px] z-20 -mx-2 px-2 py-3 space-y-2" style={{ backgroundColor: "var(--fondo)" }}>
        <input
          type="search"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setLimit(PAGE); }}
          placeholder="🔎 Busca por tour o lugar"
          aria-label="Buscar en mis reservas"
          className="w-full rounded-full border border-gray-200 bg-white px-5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400"
        />
        {/* En el celular, una lista para elegir; en computadora, botones */}
        <select
          value={filter}
          onChange={(e) => { setFilter(e.target.value); setLimit(PAGE); }}
          aria-label="Filtrar reservas"
          className="sm:hidden w-full rounded-full border-2 bg-white px-4 py-2.5 text-sm font-semibold cursor-pointer"
          style={{ borderColor: active.line ?? active.color }}
        >
          {FILTERS.map((f) => (
            <option key={f.id} value={f.id}>{f.label} ({bookings.filter((b) => f.match(b.status)).length})</option>
          ))}
        </select>
        <div className="hidden sm:flex gap-2">
          {FILTERS.map((f) => {
            const on = f.id === filter;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={on}
                onClick={() => { setFilter(f.id); setLimit(PAGE); }}
                className={`shrink-0 rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition-all ${on ? "shadow-md -translate-y-0.5" : "bg-white text-gray-600 hover:-translate-y-0.5"}`}
                style={{ borderColor: f.line ?? f.color, ...(on && { backgroundColor: f.color, color: f.text }) }}
              >
                {f.label} ({bookings.filter((b) => f.match(b.status)).length})
              </button>
            );
          })}
        </div>
      </div>

      {found.length === 0 && <p className="py-10 text-center text-sm text-gray-500">No hay reservas con ese filtro 🤷‍♀️</p>}

      {found.slice(0, limit).map((b, i) => {
        const status = STATUS[b.status] ?? STATUS.pending;
        const date = b.departures?.departure_date;
        const soon = date && (b.status === "confirmed" || b.status === "pending") ? countdown(date) : null;
        return (
          <Link key={b.id} href={`/profile/bookings/${b.id}`} className="card-fade block" style={{ animationDelay: `${(i % PAGE) * 90}ms` }}>
            <div className="group flex flex-col sm:flex-row bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="relative h-40 sm:h-auto sm:w-48 shrink-0 overflow-hidden" style={{ backgroundColor: "var(--menta-bg)" }}>
                {b.experiences?.images?.[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={b.experiences.images[0]} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                )}
              </div>
              <div className="flex-1 p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-bold text-gray-900">{b.experiences?.title ?? "Experiencia"}</h3>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold shrink-0 border border-black/10" style={{ backgroundColor: status.bg, color: status.color }}>{status.label}</span>
                </div>
                <p className="text-sm text-gray-400 mt-0.5">📍 {b.experiences?.location}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-sm text-gray-600">
                  {date && <span>📅 {new Date(`${date}T00:00:00`).toLocaleDateString("es-DO", { day: "numeric", month: "long", year: "numeric" })}</span>}
                  <span>👥 {b.participants} persona{b.participants !== 1 ? "s" : ""}</span>
                  <span className="font-bold" style={{ color: "#3DAA7A" }}>${b.total_amount}</span>
                </div>
                {soon && <p className="inline-block mt-3 px-3 py-1 rounded-full text-xs font-bold text-white" style={{ backgroundColor: "#E8694A" }}>{soon}</p>}
              </div>
            </div>
          </Link>
        );
      })}

      {found.length > limit && (
        <button type="button" onClick={() => setLimit(limit + PAGE)} className="w-full rounded-full border-2 py-2.5 text-sm font-semibold bg-white" style={{ borderColor: "#3DAA7A", color: "#3DAA7A" }}>
          Ver más ({found.length - limit})
        </button>
      )}
    </div>
  );
}
