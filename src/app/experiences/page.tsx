import { Suspense } from "react";
import Link from "next/link";
import Navbar from "@/components/ui/Navbar";
import ExperienceCard from "@/components/ui/ExperienceCard";
import FiltersClient, { MobileSearchBar } from "./FiltersClient";
import { getExperiences } from "@/lib/api/experiences";
import { MOCK } from "@/lib/mock/flag";
import { MOCK_EXPERIENCES as SAMPLE, departureDay } from "@/lib/mock-experiences";
import type { ExperienceCategory } from "@/types/database";

// ─── Mock data (fallback si la DB esta vacia) ────────────────────────────────
const MOCK_EXPERIENCES = [
  { id: "1",  title: "Excursion a Los Haitises",       location: "Samana, RD",         base_price: 65,  category: "naturaleza",  emoji: "&#127807;", duration_hours: 8,  badge: "Mas popular", providers: { avg_rating: 4.9, total_reviews: 128, business_name: "Samana Tours",         is_verified: true  } },
  { id: "2",  title: "Tour gastronomico Zona Colonial", location: "Santo Domingo, RD",  base_price: 45,  category: "gastronomia", emoji: "&#127869;", duration_hours: 3,  badge: undefined,     providers: { avg_rating: 4.7, total_reviews: 84,  business_name: "Colonial Flavors",     is_verified: true  } },
  { id: "3",  title: "Surf en Cabarete",                location: "Cabarete, RD",       base_price: 80,  category: "aventura",    emoji: "&#127940;", duration_hours: 4,  badge: "Nuevo",       providers: { avg_rating: 4.8, total_reviews: 61,  business_name: "Cabarete Surf",        is_verified: false } },
  { id: "4",  title: "Snorkel en Isla Catalina",        location: "La Romana, RD",      base_price: 55,  category: "playa",       emoji: "&#129306;", duration_hours: 6,  badge: undefined,     providers: { avg_rating: 4.6, total_reviews: 93,  business_name: "Island Trips",         is_verified: true  } },
  { id: "5",  title: "Senderismo Pico Duarte",          location: "Jarabacoa, RD",      base_price: 120, category: "aventura",    emoji: "&#9968;",   duration_hours: 48, badge: "Exclusivo",   providers: { avg_rating: 5.0, total_reviews: 37,  business_name: "Montana RD",           is_verified: true  } },
  { id: "6",  title: "Noche de bachata en vivo",        location: "Santiago, RD",       base_price: 35,  category: "noche",       emoji: "&#128131;", duration_hours: 3,  badge: undefined,     providers: { avg_rating: 4.8, total_reviews: 152, business_name: "Santiago Nights",      is_verified: false } },
  { id: "7",  title: "Cataratas El Limon a caballo",    location: "Las Terrenas, RD",   base_price: 50,  category: "aventura",    emoji: "&#128052;", duration_hours: 4,  badge: undefined,     providers: { avg_rating: 4.7, total_reviews: 76,  business_name: "Terrenas Rides",       is_verified: true  } },
  { id: "8",  title: "Degustacion de ron artesanal",    location: "Santo Domingo, RD",  base_price: 40,  category: "cultural",    emoji: "&#127867;", duration_hours: 2,  badge: undefined,     providers: { avg_rating: 4.5, total_reviews: 44,  business_name: "Ron y Cultura",        is_verified: false } },
  { id: "9",  title: "Kite surf principiantes",         location: "Cabarete, RD",       base_price: 90,  category: "aventura",    emoji: "&#129665;", duration_hours: 3,  badge: undefined,     providers: { avg_rating: 4.9, total_reviews: 29,  business_name: "KiteCabarete",         is_verified: true  } },
  { id: "10", title: "Tour de cafe y cacao",            location: "Jarabacoa, RD",      base_price: 38,  category: "cultural",    emoji: "&#9749;",   duration_hours: 3,  badge: undefined,     providers: { avg_rating: 4.6, total_reviews: 55,  business_name: "Cacao RD",             is_verified: false } },
  { id: "11", title: "Kayak Bahia de las Aguilas",      location: "Pedernales, RD",     base_price: 70,  category: "aventura",    emoji: "&#128675;", duration_hours: 5,  badge: undefined,     providers: { avg_rating: 4.9, total_reviews: 22,  business_name: "Pedernales Adventure", is_verified: true  } },
  { id: "12", title: "City tour Santo Domingo",         location: "Santo Domingo, RD",  base_price: 30,  category: "ciudad",      emoji: "&#127963;", duration_hours: 3,  badge: undefined,     providers: { avg_rating: 4.4, total_reviews: 201, business_name: "Colonial Tours",       is_verified: true  } },
];

type MockExp = typeof MOCK_EXPERIENCES[number];

// ─── Salidas de ejemplo (mismos datos que el inicio) ─────────────────────────
type WithDeparture = MockExp & { departureTime?: string; departurePoint?: string; spotsLeft?: number; capacity?: number };

function withDeparture(exp: MockExp, from: string): WithDeparture {
  const sample = SAMPLE.find((s) => s.id === String(exp.id));
  const date = sample && departureDay(sample.days, from);
  if (!sample || !date) return exp;
  return {
    ...exp,
    departureTime: `${date} · ${sample.departureTime}`,
    departurePoint: sample.departurePoint,
    spotsLeft: sample.spotsLeft,
    capacity: sample.capacity,
  };
}

// ─── Sort select (client component wrapper) ──────────────────────────────────
function SortSelect({ current }: { current: string }) {
  return (
    <select
      name="sort"
      defaultValue={current}
      form="search-form"
      className="bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-600 focus:outline-none shadow-sm"
    >
      <option value="popular">Más populares</option>
      <option value="price_asc">Precio: menor a mayor</option>
      <option value="price_desc">Precio: mayor a menor</option>
      <option value="newest">Más recientes</option>
    </select>
  );
}

// ─── Pagina principal ─────────────────────────────────────────────────────────
interface SearchParams {
  category?: string;
  search?: string;
  minPrice?: string;
  maxPrice?: string;
  duration?: string | string[];
  rating?: string;
  sort?: string;
  page?: string;
  date?: string;
  people?: string;
  country?: string;
  city?: string;
}

export default async function ExperiencesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  const category  = params.category ?? "todos";
  const search    = params.search ?? "";
  const sort      = params.sort ?? "popular";
  const page      = parseInt(params.page ?? "1", 10);
  const minPrice  = params.minPrice ? parseFloat(params.minPrice) : undefined;
  const maxPrice  = params.maxPrice ? parseFloat(params.maxPrice) : undefined;
  const durations = params.duration
    ? (Array.isArray(params.duration) ? params.duration : [params.duration])
    : [];
  const minRating = params.rating ? parseFloat(params.rating) : undefined;
  const today     = new Date().toLocaleDateString("en-CA", { timeZone: "America/Santo_Domingo" });
  const date      = params.date && params.date > today ? params.date : today;
  const people    = Number(params.people) || 0;
  const country   = params.country ?? "";
  const city      = country ? params.city ?? "" : "";

  let experiences: MockExp[] = [];
  let totalCount = 0;
  let totalPages = 1;
  let usingMock  = false;

  try {
    const result = await getExperiences({
      category: category as ExperienceCategory | "todos",
      search,
      sort: sort as "popular" | "price_asc" | "price_desc" | "rating" | "newest",
      page,
      minPrice,
      maxPrice,
      durations,
      minRating,
      // Con datos de ejemplo se trae todo: fecha y personas se filtran aquí
      ...(MOCK && { page: 1, pageSize: 100 }),
    });

    if (MOCK || result.data.length > 0) {
      experiences = result.data.map((e) => ({
        id:             e.id,
        title:          e.title,
        location:       e.location,
        base_price:     e.base_price,
        category:       e.category,
        duration_hours: e.duration_hours,
        emoji:          undefined,
        badge:          undefined,
        images:         e.images,
        providers: {
          avg_rating:    e.providers?.avg_rating ?? null,
          total_reviews: e.providers?.total_reviews ?? 0,
          business_name: e.providers?.business_name ?? "",
          is_verified:   e.providers?.is_verified ?? false,
        },
      })) as unknown as MockExp[];
      totalCount = result.count;
      totalPages = result.totalPages;
      if (MOCK) {
        const matches = experiences
          .map((e) => withDeparture(e, date))
          .filter((e) => !people || (e.spotsLeft ?? 0) >= people)
          // La ubicación viene como "Ciudad, País"
          .filter((e) => !country || (city ? e.location === `${city}, ${country}` : e.location.endsWith(`, ${country}`)));
        totalCount = matches.length;
        totalPages = Math.ceil(totalCount / 12);
        experiences = matches.slice((page - 1) * 12, page * 12);
      }
    } else {
      usingMock  = true;
      experiences = applyMockFilters(MOCK_EXPERIENCES, { category, minPrice, maxPrice, durations, minRating, search });
      totalCount = experiences.length;
      totalPages = Math.ceil(totalCount / 12);
    }
  } catch {
    usingMock  = true;
    experiences = applyMockFilters(MOCK_EXPERIENCES, { category, minPrice, maxPrice, durations, minRating, search });
    totalCount = experiences.length;
    totalPages = Math.ceil(totalCount / 12);
  }

  return (
    <div style={{ backgroundColor: "var(--fondo)", minHeight: "100vh" }}>
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8 buscar-pagina">
        {usingMock && (
          <div className="mb-4 px-4 py-2 rounded-xl text-sm text-amber-700 bg-amber-50 border border-amber-200">
            Mostrando datos de demo. La base de datos aun no tiene experiencias cargadas.
          </div>
        )}

        <div className="flex flex-col lg:flex-row lg:gap-4 buscar-fila">

          {/* Filtros sidebar */}
          <aside className="lg:w-64 flex-shrink-0 buscar-columna lg:pr-2">
            <Suspense fallback={<div className="hidden lg:block h-96 bg-white rounded-2xl animate-pulse" />}>
              <FiltersClient />
            </Suspense>
          </aside>

          {/* Resultados. Con key, al cambiar de página vuelve arriba */}
          <div key={page} className="flex-1 min-w-0 buscar-columna lg:px-2">

            <Suspense fallback={<div className="lg:hidden h-14 mb-4" />}>
              <MobileSearchBar />
            </Suspense>

            {/* Barra de busqueda */}
            <form id="search-form" method="GET" action="/experiences" className="hidden lg:flex gap-2 mb-5">
              {category !== "todos" && <input type="hidden" name="category" value={category} />}
              {minPrice != null && <input type="hidden" name="minPrice" value={minPrice} />}
              {maxPrice != null && <input type="hidden" name="maxPrice" value={maxPrice} />}
              {durations.map((d) => <input key={d} type="hidden" name="duration" value={d} />)}
              {minRating != null && <input type="hidden" name="rating" value={minRating} />}
              {params.date && <input type="hidden" name="date" value={date} />}
              {people > 0 && <input type="hidden" name="people" value={people} />}
              {country && <input type="hidden" name="country" value={country} />}
              {city && <input type="hidden" name="city" value={city} />}

              <input
                type="text"
                name="search"
                defaultValue={search}
                placeholder="Ej.: Excursión a Los Haitises"
                className="flex-1 min-w-0 bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#3DAA7A] shadow-sm"
              />
              <button
                type="submit"
                className="px-5 py-3 rounded-xl text-sm font-semibold text-white shadow-sm"
                style={{ backgroundColor: "#3DAA7A" }}
              >
                Buscar
              </button>
              <SortSelect current={sort} />
            </form>

            <p className="text-sm text-gray-400 mb-5">
              {totalCount} experiencia{totalCount !== 1 ? "s" : ""} encontrada{totalCount !== 1 ? "s" : ""}
              {category !== "todos" ? ` en "${category === "playa" ? "agua" : category === "gastronomia" ? "gastronomía" : category}"` : ""}
            </p>

            {experiences.length === 0 ? (
              <div className="text-center py-20 text-gray-400">
                <p className="text-4xl mb-4">&#128269;</p>
                <p className="font-medium">No encontramos experiencias con esos filtros.</p>
                <Link href="/experiences" className="mt-3 inline-block text-sm underline" style={{ color: "#3DAA7A" }}>
                  Ver todas las experiencias
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {experiences.map((exp) => (
                  <ExperienceCard
                    key={exp.id}
                    id={exp.id}
                    href={`/experiences/${exp.id}?date=${date}`}
                    title={exp.title}
                    location={exp.location}
                    price={exp.base_price}
                    rating={exp.providers?.avg_rating}
                    reviews={exp.providers?.total_reviews}
                    category={exp.category}
                    emoji={exp.emoji}
                    imageUrl={(exp as { images?: string[] }).images?.[0] ?? null}
                    duration={exp.duration_hours}
                    badge={exp.badge}
                    departureTime={(exp as WithDeparture).departureTime}
                    departurePoint={(exp as WithDeparture).departurePoint}
                    spotsLeft={(exp as WithDeparture).spotsLeft}
                    capacity={(exp as WithDeparture).capacity}
                    providerName={exp.providers?.business_name}
                  />
                ))}
              </div>
            )}

            {/* Paginacion */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-10 flex-wrap">
                {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => i + 1).map((p) => {
                  const q = new URLSearchParams();
                  if (category !== "todos") q.set("category", category);
                  if (search)              q.set("search", search);
                  if (sort !== "popular")  q.set("sort", sort);
                  if (minPrice != null)    q.set("minPrice", String(minPrice));
                  if (maxPrice != null)    q.set("maxPrice", String(maxPrice));
                  durations.forEach((d)  => q.append("duration", d));
                  if (minRating != null)   q.set("rating", String(minRating));
                  if (params.date)          q.set("date", date);
                  if (people > 0)           q.set("people", String(people));
                  if (country)              q.set("country", country);
                  if (city)                 q.set("city", city);
                  q.set("page", String(p));
                  return (
                    <Link
                      key={p}
                      href={`/experiences?${q.toString()}`}
                      className="w-9 h-9 rounded-lg text-sm font-medium flex items-center justify-center"
                      style={p === page
                        ? { backgroundColor: "#2B5E41", color: "white" }
                        : { backgroundColor: "var(--superficie)", color: "var(--texto-3)", border: "1px solid var(--borde)" }
                      }
                    >
                      {p}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Filtrado de mock data ────────────────────────────────────────────────────
function applyMockFilters(
  data: MockExp[],
  f: { category?: string; minPrice?: number; maxPrice?: number; durations?: string[]; minRating?: number; search?: string }
): MockExp[] {
  let r = [...data];
  if (f.category && f.category !== "todos")   r = r.filter((e) => e.category === f.category);
  if (f.search)  { const q = f.search.toLowerCase(); r = r.filter((e) => e.title.toLowerCase().includes(q) || e.location.toLowerCase().includes(q)); }
  if (f.minPrice != null)                      r = r.filter((e) => e.base_price >= f.minPrice!);
  if (f.maxPrice != null && f.maxPrice > 0)    r = r.filter((e) => e.base_price <= f.maxPrice!);
  if (f.durations && f.durations.length > 0)   r = r.filter((e) => f.durations!.some((d) => {
    const h = e.duration_hours;
    if (d === "lt3")  return h < 3;
    if (d === "3a8")  return h >= 3 && h <= 8;
    if (d === "full") return h > 8  && h <= 24;
    if (d === "multi") return h > 24;
    return false;
  }));
  if (f.minRating != null) r = r.filter((e) => (e.providers.avg_rating ?? 0) >= f.minRating!);
  return r;
}
