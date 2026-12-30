"use client";

import { useEffect, useRef, useState } from "react";
import ExperienceCard from "./ExperienceCard";
import { useT } from "@/lib/lang";
import { COUNTRIES, MOCK_EXPERIENCES, departureDay, hasDeparture } from "@/lib/mock-experiences";
import { db } from "@/lib/mock/db";

// Compara sin importar mayúsculas ni acentos
const clean = (t: string) => t.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

const COUNTRY_EN: Record<string, string> = {
  "República Dominicana": "Dominican Republic", "México": "Mexico", "Perú": "Peru",
};

// Filas que se muestran al elegir país, antes de buscar algo concreto
const ROWS = [
  { title: (c: string) => `Experiencias en ${c}`, en: (c: string) => `Experiences in ${c}`, categories: null },
  { title: () => "Para salir de la ciudad", en: () => "Get out of the city", categories: ["naturaleza", "playa", "aventura"] },
  { title: () => "Sabores y cultura", en: () => "Food and culture", categories: ["gastronomia", "cultural", "noche"] },
];

const COUNTRY_BY_CODE: Record<string, string> = {
  DO: "República Dominicana", CO: "Colombia", MX: "México", PE: "Perú", AR: "Argentina", CR: "Costa Rica",
};

// Respaldo si no se sabe el país por IP: zona horaria del navegador
function detectCountry() {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  if (zone === "America/Santo_Domingo") return "República Dominicana";
  if (zone === "America/Bogota") return "Colombia";
  if (zone === "America/Lima") return "Perú";
  if (zone === "America/Costa_Rica") return "Costa Rica";
  if (/^America\/(Argentina\/|Buenos_Aires|Cordoba|Mendoza)/.test(zone)) return "Argentina";
  if (/^America\/(Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Mazatlan|Bahia_Banderas|Hermosillo|Tijuana)$/.test(zone)) return "México";
  return "";
}

type Experience = (typeof MOCK_EXPERIENCES)[number];

// `from`: fecha elegida o la de hoy, para saber de qué día es la salida
function Card({ item, from }: { item: Experience; from: string }) {
  const { country, tags: _tags, days, ...x } = item;
  const t = useT();
  const agencyId = db.experiences.find((e) => e.id === x.id)?.provider_id;
  const agency = db.providers.find((p) => p.id === agencyId);
  const day = from ? departureDay(days, from, t("es-DO", "en-US")) : undefined;
  return (
    <ExperienceCard
      {...x}
      href={from ? `/experiences/${x.id}?date=${from}` : undefined}
      location={`${x.location}, ${t(country, COUNTRY_EN[country] ?? country)}`}
      departureTime={day ? `${day} · ${x.departureTime}` : x.departureTime}
      providerName={agency?.business_name}
      rating={agency?.avg_rating}
      reviews={agency?.total_reviews}
    />
  );
}

function Row({ title, items, slide, from }: { title: string; items: Experience[]; slide: boolean; from: string }) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const move = (dir: number) => ref.current?.scrollBy({ left: dir * (ref.current.clientWidth + 16), behavior: "smooth" });

  // Arrastrar con el mouse como en touch (el touch real ya lo hace el navegador)
  const dragged = useRef(false);
  function startDrag(e: React.MouseEvent) {
    const el = ref.current;
    dragged.current = false;
    if (!el || e.button !== 0 || el.scrollWidth <= el.clientWidth) return;
    e.preventDefault(); // evita seleccionar texto o arrastrar la foto mientras se mueve
    const startX = e.clientX;
    const startLeft = el.scrollLeft;
    const onMove = (ev: MouseEvent) => {
      const dx = ev.clientX - startX;
      if (Math.abs(dx) > 5) dragged.current = true;
      if (!dragged.current) return;
      el.style.scrollSnapType = "none";
      el.scrollLeft = startLeft - dx;
    };
    const onUp = (ev: MouseEvent) => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      if (!dragged.current) return;
      // Al soltar se acomoda en una tarjeta completa, hacia donde se arrastró
      const step = (el.firstElementChild as HTMLElement).offsetWidth + 16;
      const round = ev.clientX < startX ? Math.ceil : Math.floor;
      el.scrollTo({ left: round(el.scrollLeft / step) * step, behavior: "smooth" });
      setTimeout(() => (el.style.scrollSnapType = ""), 500);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }
  // Con pocas tarjetas se reparten centradas y más grandes, sin flechas
  const few = items.length <= 3;
  const arrow = "w-9 h-9 rounded-full bg-white border border-gray-200 text-gray-700 shadow-sm";

  if (items.length === 0) return null;

  return (
    <section className="mt-10 -mx-3 px-3 overflow-x-clip">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900">{title}</h2>
        {!few && (
          <div className={`flex gap-2 ${items.length <= 4 ? "lg:hidden" : ""}`}>
            <button type="button" aria-label={t("Anterior", "Previous")} onClick={() => move(-1)} className={arrow}>←</button>
            <button type="button" aria-label={t("Siguiente", "Next")} onClick={() => move(1)} className={arrow}>→</button>
          </div>
        )}
      </div>
      <div
        ref={ref}
        onMouseDown={startDrag}
        onDragStart={(e) => e.preventDefault()}
        // Soltar después de arrastrar no debe abrir la tarjeta
        onClickCapture={(e) => { if (dragged.current) { e.preventDefault(); e.stopPropagation(); } }}
        className={few ? "flex flex-col sm:flex-row justify-center gap-8 pb-3" : "flex gap-4 overflow-x-auto snap-x snap-mandatory -mx-3 -mt-3 px-3 pt-3 pb-8 scroll-px-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"}>
        {items.map((item, i) => (
          <div
            key={item.id}
            className={`${slide ? "card-in" : "card-fade"} ${few ? "w-full sm:flex-1 sm:max-w-sm" : "flex-shrink-0 snap-start w-full sm:w-[calc((100%-1rem)/2)] md:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)]"}`}
            style={{ animationDelay: `${Math.min(i, 5) * (slide ? 130 : 60)}ms` }}
          >
            <Card item={item} from={from} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function HomeSearch() {
  const t = useT();
  const countryName = (name: string) => t(name, COUNTRY_EN[name] ?? name);
  // Arranca en el país de lanzamiento para que las tarjetas salgan desde el primer pintado
  const [country, setCountry] = useState("República Dominicana");
  const [countryText, setCountryText] = useState("República Dominicana");
  // Solo un cambio de país anima desde la derecha; la carga inicial aparece suave
  const [changed, setChanged] = useState(false);
  const picked = useRef(false);
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState("");
  const [people, setPeople] = useState("");
  const [today, setToday] = useState("");
  // Al bajar, el buscador se frena debajo del header (sticky); esto solo le pone el fondo
  const [stuck, setStuck] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setStuck(!entry.isIntersecting && entry.boundingClientRect.top < 80),
      { rootMargin: "-80px 0px 0px 0px" },
    );
    if (sentinelRef.current) observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setToday(new Date().toLocaleDateString("en-CA")); // AAAA-MM-DD en hora local
    fetch("/api/geo", { signal: AbortSignal.timeout(3000) })
      .then((res) => res.json())
      .then(({ country: code }) => (code ? COUNTRY_BY_CODE[code] ?? "" : detectCountry()))
      .catch(() => detectCountry())
      .then((found) => {
        // No pisar el país si el turista ya eligió uno
        if (!found || found === "República Dominicana" || picked.current) return;
        setChanged(true);
        setCountry(found);
        setCountryText(found);
      });
  }, []);

  // Con un país ya elegido se muestra la lista completa para poder cambiarlo
  const options = COUNTRIES.filter((c) => countryText === country || clean(`${c.name} ${countryName(c.name)}`).includes(clean(countryText)));

  function pick(name: string) {
    picked.current = true;
    if (name !== country) setChanged(true);
    setCountry(name);
    setCountryText(name);
    setOpen(false);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (open && countryText && options[0]) return pick(options[0].name);
  }

  const inCountry = MOCK_EXPERIENCES.filter((x) => !country || x.country === country);
  const results = inCountry.filter(
    (x) =>
      (!date || hasDeparture(x.days, new Date(`${date}T12:00:00Z`))) &&
      (!people || x.spotsLeft >= Number(people)),
  );
  const filtering = Boolean(date || people);

  return (
    <>
      <div ref={sentinelRef} />
      <div data-stuck={stuck || undefined} className="search-stick sm:sticky sm:top-20 sm:z-40 py-3">
      <form onSubmit={submit} className="search-bar flex flex-col sm:flex-row sm:items-center max-w-3xl mx-auto shadow-lg rounded-3xl sm:rounded-full bg-white border border-gray-200 p-1.5 text-left">
        <div className="search-seg relative flex-1">
          <label htmlFor="s-country" className={`block px-5 pt-2 text-xs font-bold text-gray-900`}>{t("Dónde", "Where")}</label>
          <input
            id="s-country"
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls="paises"
            autoComplete="off"
            placeholder={t("¿En qué país?", "Which country?")}
            value={countryText === country ? countryName(country) : countryText}
            onFocus={(e) => { e.target.select(); setOpen(true); }}
            onChange={(e) => {
              setCountryText(e.target.value);
              setOpen(true);
              if (!e.target.value) { setCountry(""); }
            }}
            onBlur={() => { setOpen(false); setCountryText(countryText ? country : ""); }}
            onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
            className={`w-full px-5 pb-2 text-gray-700 focus:outline-none text-sm bg-transparent`}
          />
          {open && (
            <ul id="paises" role="listbox" className="absolute left-0 right-0 top-full mt-3 z-30 bg-white border border-gray-200 rounded-xl shadow-lg py-1 text-left">
              {options.map((c) => (
                <li
                  key={c.name}
                  role="option"
                  aria-selected={c.name === country}
                  onMouseDown={(e) => { e.preventDefault(); pick(c.name); }}
                  className="cursor-pointer px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  {c.flag} {countryName(c.name)}
                </li>
              ))}
              {options.length === 0 && <li className="px-4 py-2 text-sm text-gray-400">{t("Sin resultados", "No results")}</li>}
            </ul>
          )}
        </div>
        <div className="search-seg sm:w-48">
        <label htmlFor="s-date" className={`block px-5 pt-2 text-xs font-bold text-gray-900`}>{t("Fecha", "Date")}</label>
        <input
          id="s-date"
          type="date"
          min={today}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className={`w-full px-5 pb-2 text-gray-700 focus:outline-none text-sm bg-transparent`}
        />
        </div>
        <div className="search-seg sm:w-36">
        <label htmlFor="s-people" className={`block px-5 pt-2 text-xs font-bold text-gray-900`}>{t("Quién", "Who")}</label>
        <input
          id="s-people"
          type="number"
          placeholder={t("¿Cuántos?", "How many?")}
          min={1}
          max={50}
          value={people}
          onChange={(e) => setPeople(e.target.value)}
          className={`w-full px-5 pb-2 text-gray-700 focus:outline-none text-sm bg-transparent`}
        />
        </div>
        <button type="submit" className="sm:ml-2 px-7 py-3.5 rounded-full text-white font-semibold text-sm whitespace-nowrap" style={{ backgroundColor: "#E8694A" }}>
          {t("Buscar", "Search")}
        </button>
      </form>
      </div>

      {(country || filtering) && (
        <div className="max-w-6xl mx-auto mt-12 text-left">
          {!filtering ? (
            ROWS.slice(0, inCountry.length > 3 ? ROWS.length : 1).map((row, i) => (
              <Row
                key={`${country}-${i}`}
                slide={changed}
                from={today}
                title={t(row.title(country), row.en(countryName(country)))}
                items={inCountry.filter((x) => !row.categories || row.categories.includes(x.category))}
              />
            ))
          ) : results.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
              {results.map((item) => <Card key={item.id} item={item} from={date || today} />)}
            </div>
          ) : (
            <p className="text-center text-sm text-gray-500 mt-8">{t("No encontramos experiencias con esa búsqueda.", "No experiences match your search.")}</p>
          )}
        </div>
      )}
    </>
  );
}
