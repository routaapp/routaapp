"use client";

import Link from "next/link";
import { useState } from "react";
import { SERVICE_FEE } from "@/lib/payment-plan";

interface Props {
  experienceId: string;
  /** Salidas disponibles (AAAA-MM-DD), en orden */
  dates: { date: string; price: number }[];
  /** Fecha que el turista buscó; se marca esa o la siguiente disponible */
  wanted?: string;
  /** Lugares restantes: máximo de personas que se pueden reservar */
  spots: number;
  /** Personas ya elegidas, al volver desde el pago */
  initialPeople?: number;
}

const WEEK = ["D", "L", "M", "M", "J", "V", "S"];
const format = (date: string, opts: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("es-DO", { ...opts, timeZone: "UTC" });

export default function BookingDate({ experienceId, dates, wanted, spots, initialPeople = 1 }: Props) {
  const first = dates.find((d) => wanted && d.date >= wanted) ?? dates[0];
  const [selected, setSelected] = useState(first?.date ?? "");
  const [open, setOpen] = useState(false);
  const [people, setPeople] = useState(Math.min(Math.max(1, initialPeople), Math.max(1, spots)));
  const [month, setMonth] = useState(selected.slice(0, 7));

  const current = dates.find((d) => d.date === selected);
  if (!current) {
    return <p className="text-sm text-gray-400 text-center py-4 mb-5">Sin fechas disponibles.</p>;
  }

  const [year, m] = month.split("-").map(Number);
  const blanks = new Date(Date.UTC(year, m - 1, 1)).getUTCDay();
  const total = new Date(Date.UTC(year, m, 0)).getUTCDate();
  const minMonth = dates[0].date.slice(0, 7);
  const maxMonth = dates[dates.length - 1].date.slice(0, 7);
  const move = (step: number) => setMonth(new Date(Date.UTC(year, m - 1 + step, 1)).toISOString().slice(0, 7));

  return (
    <div className="mb-5">
      <p>
        <span className="text-2xl font-bold underline" style={{ color: "#3DAA7A" }}>${current.price * people} USD</span>
        <span className="text-gray-700 ml-1">por {people} {people === 1 ? "persona" : "personas"}</span>
      </p>
      <p className="text-xs text-gray-500 mt-1 mb-4">+ ${SERVICE_FEE} de tarifa de servicio al pagar</p>

      <div className="rounded-xl border border-gray-200">
          <button
            type="button"
            onClick={() => { setMonth(selected.slice(0, 7)); setOpen(!open); }}
            aria-expanded={open}
            className="block w-full text-left p-3 cursor-pointer"
          >
            <span className="block text-[11px] font-bold uppercase text-gray-900">Fecha</span>
            <span className="text-sm text-gray-700">{format(selected, { day: "numeric", month: "numeric", year: "numeric" })}</span>
          </button>
        <label className="block p-3 border-t border-gray-200 cursor-pointer">
          <span className="block text-[11px] font-bold uppercase text-gray-900">Personas</span>
          <select value={people} onChange={(e) => setPeople(Number(e.target.value))} className="w-full bg-transparent text-sm text-gray-700 cursor-pointer focus:outline-none">
            {Array.from({ length: Math.max(1, spots) }, (_, i) => (
              <option key={i} value={i + 1}>{i + 1} {i === 0 ? "persona" : "personas"}</option>
            ))}
          </select>
        </label>
      </div>

      {open && (
      <div className="mt-2 p-3 rounded-xl border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <button type="button" onClick={() => move(-1)} disabled={month <= minMonth} aria-label="Mes anterior" className="w-8 h-8 cursor-pointer disabled:opacity-25 disabled:cursor-default text-gray-700">‹</button>
            <p className="text-sm font-semibold text-gray-900 first-letter:uppercase">{format(`${month}-01`, { month: "long", year: "numeric" })}</p>
            <button type="button" onClick={() => move(1)} disabled={month >= maxMonth} aria-label="Mes siguiente" className="w-8 h-8 cursor-pointer disabled:opacity-25 disabled:cursor-default text-gray-700">›</button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {WEEK.map((d, i) => <span key={i} className="text-gray-400 py-1">{d}</span>)}
            {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
            {Array.from({ length: total }, (_, i) => {
              const date = `${month}-${String(i + 1).padStart(2, "0")}`;
              const available = dates.some((d) => d.date === date);
              const active = date === selected;
              return (
                <button
                  key={date}
                  type="button"
                  disabled={!available}
                  onClick={() => { setSelected(date); setOpen(false); }}
                  aria-pressed={active}
                  aria-label={format(date, { day: "numeric", month: "long" })}
                  className={`h-8 rounded-lg ${available ? "cursor-pointer font-semibold" : "text-gray-400 opacity-40 line-through cursor-not-allowed"}`}
                  style={active
                    ? { backgroundColor: "#3DAA7A", color: "#fff" }
                    : available ? { backgroundColor: "#3DAA7A26", color: "var(--verde-texto)" } : undefined}
                >
                  {active ? "✓" : i + 1}
                </button>
              );
            })}
          </div>
      </div>
      )}

      {spots <= 0 ? (
        <p className="mt-4 py-3 rounded-full text-center font-semibold border border-gray-200 text-gray-400">Agotado</p>
      ) : (
      <Link href={`/booking/confirm?exp=${experienceId}&date=${selected}&people=${people}`} className="block w-full mt-4 py-3 rounded-full text-white font-semibold text-center" style={{ backgroundColor: "#3DAA7A" }}>
        Reserva
      </Link>
      )}
      {spots > 0 && <p className="mt-3 text-sm text-center text-gray-700">No se hará ningún cargo por el momento</p>}
    </div>
  );
}
