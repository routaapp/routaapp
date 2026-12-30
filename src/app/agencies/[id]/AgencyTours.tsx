"use client";

import { useEffect, useState } from "react";
import ExperienceCard from "@/components/ui/ExperienceCard";
import { MOCK_EXPERIENCES, hasDeparture } from "@/lib/mock-experiences";

// Compara sin importar mayúsculas ni acentos
const clean = (t: string) => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

const LABEL = "block px-5 pt-2 text-xs font-bold text-gray-900";
const INPUT = "w-full px-5 pb-2 text-gray-700 focus:outline-none text-sm bg-transparent";

export default function AgencyTours({ ids }: { ids: string[] }) {
  const [text, setText] = useState("");
  const [date, setDate] = useState("");
  const [people, setPeople] = useState("");
  const [order, setOrder] = useState("");
  const [today, setToday] = useState("");
  useEffect(() => setToday(new Date().toLocaleDateString("en-CA")), []);

  const found = MOCK_EXPERIENCES.filter((e) => ids.includes(e.id))
    .filter((e) => clean(`${e.title} ${e.location} ${e.country}`).includes(clean(text)))
    .filter((e) => !date || hasDeparture(e.days, new Date(`${date}T12:00:00Z`)))
    .filter((e) => !people || e.spotsLeft >= Number(people));
  if (order) found.sort((a, b) => (order === "barato" ? a.price - b.price : b.price - a.price));

  return (
    <>
      <div className="search-bar flex flex-col sm:flex-row sm:items-center shadow-lg rounded-3xl sm:rounded-full bg-white border border-gray-200 p-1.5 text-left">
        <div className="search-seg flex-1">
          <label htmlFor="a-text" className={LABEL}>Dónde</label>
          <input id="a-text" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Lugar o tour" className={INPUT} />
        </div>
        <div className="search-seg sm:w-44">
          <label htmlFor="a-date" className={LABEL}>Fecha</label>
          <input id="a-date" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} className={INPUT} />
        </div>
        <div className="search-seg sm:w-32">
          <label htmlFor="a-people" className={LABEL}>Quién</label>
          <input id="a-people" type="number" min={1} max={50} value={people} onChange={(e) => setPeople(e.target.value)} placeholder="¿Cuántos?" className={INPUT} />
        </div>
        <div className="search-seg sm:w-44">
          <label htmlFor="a-order" className={LABEL}>Precio</label>
          <select id="a-order" value={order} onChange={(e) => setOrder(e.target.value)} className={`${INPUT} cursor-pointer`}>
            <option value="">Recomendados</option>
            <option value="barato">Más baratos</option>
            <option value="caro">Más caros</option>
          </select>
        </div>
      </div>

      {found.length === 0 ? (
        <div className="mt-4 rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-gray-500 mb-3">No hay experiencias con esa búsqueda 🤷‍♀️</p>
          <button type="button" onClick={() => { setText(""); setDate(""); setPeople(""); }} className="px-5 py-2.5 rounded-full text-sm font-semibold text-white" style={{ backgroundColor: "#3DAA7A" }}>Ver todas</button>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {found.map((e) => (
            <ExperienceCard key={e.id} id={e.id} title={e.title} location={`${e.location}, ${e.country}`} price={e.price} category={e.category} imageUrl={e.imageUrl} departurePoint={e.departurePoint} href={date ? `/experiences/${e.id}?date=${date}` : undefined} />
          ))}
        </div>
      )}
    </>
  );
}
