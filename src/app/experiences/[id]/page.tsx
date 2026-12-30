import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/ui/Navbar";
import ExperienceCard from "@/components/ui/ExperienceCard";
import WishlistButton from "@/components/ui/WishlistButton";
import BookingDate from "@/components/ui/BookingDate";
import Gallery from "@/components/ui/Gallery";
import ReviewsLink from "@/components/ui/ReviewsLink";
import { getExperienceById } from "@/lib/api/experiences";
import { createClient } from "@/lib/supabase/server";
import { MOCK_EXPERIENCES, hasDeparture, stopsFor, DAY_PLAN, EXTRA_POINTS } from "@/lib/mock-experiences";
import { MOCK } from "@/lib/mock/flag";

// ─── Datos fallback para demo (cuando la DB está vacía) ──────────────────────
const PLACEHOLDER: Record<string, object> = {
  "1": {
    title: "Excursion a Los Haitises",
    location: "Samana, Republica Dominicana",
    base_price: 65,
    category: "naturaleza",
    emoji: "&#127807;",
    duration_hours: 8,
    max_capacity: 12,
    description: "Los Haitises es uno de los parques nacionales mas impresionantes del Caribe. Este tour te lleva a traves de sus manglares milenarios, cuevas con pinturas tainas y una biodiversidad unica.\n\nComenzaras con un recorrido en lancha por la bahia, observando las formaciones karsticas del parque. Visitaras las cuevas de Arena y La Linea, con pictografias de los tainos originales.\n\nEl tour incluye snorkel en aguas cristalinas, almuerzo tipico dominicano a bordo, y guia certificado.",
    includes: ["Transporte ida y vuelta", "Lancha privada", "Guia certificado", "Almuerzo tipico", "Equipo de snorkel", "Seguro de viaje"],
    notIncludes: ["Bebidas adicionales", "Propinas", "Fotos profesionales"],
    providers: { id: "p1", business_name: "Tours Samana Pro", avg_rating: 4.9, total_reviews: 128, is_verified: true, whatsapp: "+18095550000" },
    images: [],
  },
};

const RELATED = [
  { id: "4", title: "Snorkel en Isla Catalina", location: "La Romana, RD", price: 55, rating: 4.6, reviews: 93, category: "playa", emoji: "&#129347;", duration: 6 },
  { id: "7", title: "Cataratas El Limon a caballo", location: "Las Terrenas, RD", price: 50, rating: 4.7, reviews: 76, category: "aventura", emoji: "&#128052;", duration: 4 },
  { id: "3", title: "Surf en Cabarete", location: "Cabarete, RD", price: 80, rating: 4.8, reviews: 61, category: "aventura", emoji: "&#127940;", duration: 4 },
];

interface Props { params: Promise<{ id: string }>; searchParams: Promise<{ date?: string; people?: string }> }

export default async function ExperienceDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { date: wanted, people } = await searchParams;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Santo_Domingo" });
  // Datos de ejemplo: los mismos que muestra la tarjeta
  const sample = MOCK ? MOCK_EXPERIENCES.find((e) => e.id === id) : undefined;

  // ── Intentar obtener datos reales de Supabase ──────────────────────────────
  let exp: any = null;
  let departures: any[] = [];
  let reviews: any[] = [];
  let usingFallback = false;

  try {
    const dbExp = await getExperienceById(id);

    if (dbExp) {
      // Mapear a la forma que espera la plantilla
      const p = dbExp.providers as any;
      exp = {
        title:        dbExp.title,
        location:     dbExp.location,
        base_price:   Number(dbExp.base_price),
        category:     dbExp.category,
        emoji:        null,
        duration_hours: Number(dbExp.duration_hours),
        max_capacity: dbExp.max_capacity,
        description:  dbExp.description,
        includes:     (dbExp as any).includes ?? [],   // TODO: agregar columna al schema
        notIncludes:  (dbExp as any).notIncludes ?? [],
        images:       dbExp.images ?? [],
        providers: {
          id:            p?.id ?? "",
          business_name: p?.business_name ?? "",
          avg_rating:    p?.avg_rating ?? null,
          total_reviews: p?.total_reviews ?? 0,
          is_verified:   p?.is_verified ?? false,
          whatsapp:      p?.whatsapp ?? null,
          logo_url:      p?.logo_url ?? null,
        },
      };

      // Obtener salidas activas para esta experiencia
      const supabase = await createClient();
      const { data: deps } = await supabase
        .from("departures")
        .select("id, departure_date, departure_time, price_override, capacity, spots_taken")
        .eq("experience_id", id)
        .eq("status", "active")
        .order("departure_date", { ascending: true })
        .limit(6);
      departures = (deps ?? []).map((d: any) => ({
        id:         d.id,
        date:       d.departure_date,
        time:       d.departure_time ?? "—",
        price:      d.price_override != null ? Number(d.price_override) : Number(dbExp.base_price),
        spots_left: Math.max(0, (d.capacity ?? dbExp.max_capacity) - d.spots_taken),
      }));

      // Obtener reseñas del proveedor (las ultimas 5)
      if (p?.id) {
        const { data: revs } = await supabase
          .from("reviews")
          .select("id, rating, comment, created_at, experience_id")
          .eq("provider_id", p.id)
          .order("created_at", { ascending: false })
          .limit(5);
        reviews = (revs ?? []).map((r: any) => ({
          name:    "Turista verificado",
          country: "🌎",
          rating:  r.rating,
          comment: r.comment ?? "",
          date:    new Date(r.created_at).toLocaleDateString("es-DO", { month: "long", year: "numeric" }),
          verified: true,
        }));
      }
    } else {
      // Fallback a datos de demo
      usingFallback = true;
      const placeholder = (PLACEHOLDER[id] ?? PLACEHOLDER["1"]) as any;
      exp = placeholder;
    }
  } catch {
    usingFallback = true;
    const placeholder = (PLACEHOLDER[id] ?? PLACEHOLDER["1"]) as any;
    exp = placeholder;
  }

  if (!exp) return notFound();

  // Fallback de salidas para demo
  if (usingFallback || departures.length === 0) {
    const now = new Date();
    departures = [
      {
        id: "D001",
        date: new Date(now.getTime() + 3 * 86400000).toISOString().slice(0, 10),
        time: "07:00",
        price: exp.base_price,
        spots_left: 5,
      },
      {
        id: "D002",
        date: new Date(now.getTime() + 10 * 86400000).toISOString().slice(0, 10),
        time: "07:00",
        price: exp.base_price,
        spots_left: 12,
      },
    ];
  }

  // Con datos de ejemplo: todos los días de salida de los próximos 90 días
  const bookingDates = sample
    ? Array.from({ length: 90 }, (_, i) => new Date(Date.parse(`${today}T12:00:00Z`) + i * 86400000))
        .filter((d) => hasDeparture(sample.days, d))
        .map((d) => ({ date: d.toISOString().slice(0, 10), price: sample.price }))
    : departures.map((d) => ({ date: d.date, price: d.price }));

  return (
    <div style={{ backgroundColor: "var(--fondo)", minHeight: "100vh" }}>
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">

        {/* Breadcrumb */}
        <div className="text-sm text-gray-400 mb-4 flex items-center gap-2">
          <Link href="/" className="hover:text-green-700">Inicio</Link>
          <span>/</span>
          <Link href="/experiences" className="hover:text-green-700">Experiencias</Link>
          <span>/</span>
          <span className="text-gray-600">{exp.title}</span>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 min-w-0">

        {/* Galeria */}
        <div className="relative mb-8">
          <Gallery images={exp.images ?? []} title={exp.title} emoji={exp.emoji} />
          <div className="absolute top-4 right-4">
            <WishlistButton experienceId={id} />
          </div>
        </div>

          {/* INFO PRINCIPAL */}
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <span className="text-xs font-semibold px-3 py-1 rounded-full capitalize text-white" style={{ backgroundColor: "#3DAA7A" }}>
                {exp.category}
              </span>
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mb-2">{exp.title}</h1>
            <div className="flex items-center justify-between gap-3 flex-wrap text-sm mb-6">
              {sample ? (
                <span className="font-semibold" style={{ color: sample.spotsLeft <= 3 ? "var(--aviso)" : "var(--verde-texto)" }}>
                  &#128101; {sample.spotsLeft === 0 ? "Agotado" : sample.spotsLeft === 1 ? `Queda 1 lugar de ${sample.capacity}` : `Quedan ${sample.spotsLeft} de ${sample.capacity} lugares`}
                </span>
              ) : (
                <span className="text-gray-400">&#128101; Max {exp.max_capacity} personas</span>
              )}

              {/* Agencia */}
              <div className="sm:ml-auto flex items-center gap-3">
                {/* Logo de la agencia; sin logo, sus iniciales */}
                <Link href={`/agencies/${exp.providers?.id}`} aria-label={`Ver perfil de ${exp.providers?.business_name ?? "la agencia"}`} className="hover:opacity-80 w-10 h-10 rounded-full overflow-hidden flex items-center justify-center text-sm font-bold flex-shrink-0" style={{ backgroundColor: "#6FCFAB30", color: "var(--verde-texto)" }}>
                  {exp.providers?.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={exp.providers.logo_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    String(exp.providers?.business_name ?? "P").split(" ").slice(0, 2).map((w: string) => w[0]).join("").toUpperCase()
                  )}
                </Link>
                <div className="text-right">
                  <p className="flex items-center justify-end gap-1.5 font-semibold text-gray-900">
                    {exp.providers?.is_verified ? (
                      <span tabIndex={0} aria-label="Verificado" className="relative group inline-flex items-center justify-center w-5 h-5 rounded-full text-xs text-white cursor-help" style={{ backgroundColor: "#3DAA7A" }}>
                        &#10003;
                        <span role="tooltip" className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-1 rounded-md text-xs font-semibold text-white whitespace-nowrap opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity z-10" style={{ backgroundColor: "#3DAA7A" }}>
                          Verificado
                        </span>
                      </span>
                    ) : (
                      <span aria-hidden="true" className="inline-flex items-center justify-center w-5 h-5 rounded-full text-xs text-white" style={{ backgroundColor: "#9CA3AF" }}>
                        &#10003;
                      </span>
                    )}
                    <Link href={`/agencies/${exp.providers?.id}`} className="hover:underline">
                      {exp.providers?.business_name ?? "Proveedor"}
                    </Link>
                  </p>
                  {exp.providers?.avg_rating && (
                    <p className="text-xs text-gray-400">
                      <ReviewsLink>&#11088; <strong>{exp.providers.avg_rating}</strong> &middot; {exp.providers.total_reviews} reseñas</ReviewsLink>
                    </p>
                  )}
                </div>
                {exp.providers?.whatsapp && (
                  <a
                    href={`https://wa.me/${exp.providers.whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp"
                    title="WhatsApp"
                    className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 hover:scale-110 transition-transform"
                    style={{ backgroundColor: "#25D366" }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/whatsapp.svg" alt="" className="w-5 h-5" />
                  </a>
                )}
              </div>
            </div>

            {/* Descripcion */}
            <div className="mb-6 p-5 bg-white rounded-2xl border border-gray-100 shadow-sm" style={{ borderLeft: "4px solid #3DAA7A" }}>
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Sobre esta experiencia</h2>
              {(exp.description || "").split("\n\n").map((p: string, i: number) => (
                p.trim() ? <p key={i} className="text-gray-600 leading-relaxed mb-2 last:mb-0 text-sm">{p}</p> : null
              ))}
            </div>

            {sample && (
              <>
                <div className="mb-6 p-5 bg-white rounded-2xl border border-gray-100 shadow-sm">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Lugares que vas a visitar</h2>
                  <ol>
                    {stopsFor(sample.title, sample.location).map((stop, i, all) => (
                      <li key={stop} className="relative flex items-center gap-3 pb-4 last:pb-0">
                        {i < all.length - 1 && (
                          <span aria-hidden="true" className="absolute left-4 top-8 bottom-0 border-l-2 border-dashed" style={{ borderColor: "#3DAA7A66" }} />
                        )}
                        <span className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{ backgroundColor: i === all.length - 1 ? "#E8694A" : "#3DAA7A" }}>
                          {i + 1}
                        </span>
                        <span className="text-sm font-medium text-gray-800">{stop}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="mb-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-3">Puntos de salida</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[EXTRA_POINTS[sample.title], [sample.departureTime, sample.departurePoint]].filter(Boolean).map((point) => (
                      <div key={point![1]} className="p-4 rounded-2xl" style={{ backgroundColor: "#3DAA7A14", border: "1px solid #3DAA7A40" }}>
                        <span className="inline-block px-3 py-1 rounded-full text-sm font-bold text-white mb-2" style={{ backgroundColor: "#3DAA7A" }}>
                          {point![0]}
                        </span>
                        <p className="text-sm font-medium text-gray-800">&#128652; {point![1]}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {sample.duration >= 24 && (
                  <div className="mb-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-3">Incluye por día</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {DAY_PLAN.map((items, i) => (
                        <div key={i} className="rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm">
                          <p className="px-4 py-3 font-bold text-white flex items-center justify-between" style={{ backgroundColor: i % 2 ? "#E8694A" : "#3DAA7A" }}>
                            Día {i + 1}
                            <span aria-hidden="true" className="text-xl">{i === 0 ? "🌅" : "🏁"}</span>
                          </p>
                          <ul className="p-3 space-y-2">
                            {items.map((item) => (
                              <li key={item} className="flex items-center gap-3 text-sm font-medium text-gray-800">
                                <span aria-hidden="true" className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{ backgroundColor: i % 2 ? "#E8694A1F" : "#3DAA7A1F" }}>
                                  {({ Desayuno: "🍳", Almuerzo: "🍛", Cena: "🍽️", Hospedaje: "🛏️", "Refrigerio de regreso": "🥪" } as Record<string, string>)[item] ?? "✓"}
                                </span>
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Incluye / No incluye */}
            {(exp.includes?.length > 0 || exp.notIncludes?.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {exp.includes?.length > 0 && (
                  <div className="rounded-2xl p-4" style={{ backgroundColor: "#2E9E6B14", border: "1px solid #2E9E6B40" }}>
                    <h3 className="font-semibold mb-3" style={{ color: "#2E9E6B" }}>&#10003; Incluye</h3>
                    <ul className="space-y-2">
                      {exp.includes.map((item: string) => (
                        <li key={item} className="text-sm text-gray-700 flex items-start gap-2">
                          <span className="font-bold" style={{ color: "#2E9E6B" }}>&#10003;</span>{item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {exp.notIncludes?.length > 0 && (
                  <div className="rounded-2xl p-4" style={{ backgroundColor: "#DC4C4C14", border: "1px solid #DC4C4C40" }}>
                    <h3 className="font-semibold mb-3" style={{ color: "#DC4C4C" }}>&#10007; No incluye</h3>
                    <ul className="space-y-2">
                      {exp.notIncludes.map((item: string) => (
                        <li key={item} className="text-sm text-gray-700 flex items-start gap-2">
                          <span className="font-bold" style={{ color: "#DC4C4C" }}>&#10007;</span>{item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Reseñas */}
            <details id="resenas" className="group scroll-mt-24">
              <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden mb-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Reseñas{" "}
                    <span className="text-gray-400 font-normal">({exp.providers?.total_reviews || reviews.length})</span>
                  </h2>
                  <span aria-hidden="true" className="w-9 h-9 rounded-full flex items-center justify-center text-white transition-transform group-open:rotate-180" style={{ backgroundColor: "#3DAA7A" }}>
                    &#9662;
                  </span>
                </div>
                <div className="rounded-xl p-3 flex items-center gap-2"
                  style={{ backgroundColor: "#3DAA7A0C", border: "1px solid #3DAA7A20" }}>
                  <span className="text-sm">&#10003;</span>
                  <p className="text-xs text-gray-600">
                    Solo turistas que reservaron y completaron el tour por Routa pueden dejar reseña.
                  </p>
                </div>
              </summary>

              {reviews.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <p className="text-2xl mb-2">💬</p>
                  <p className="text-sm">Aun no hay reseñas para este proveedor.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((rev, idx) => (
                    <div key={idx} className="bg-white rounded-xl border border-gray-100 p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold"
                            style={{ backgroundColor: "#6FCFAB30", color: "var(--verde-texto)" }}>
                            {rev.country}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{rev.name}</p>
                            <p className="text-xs text-gray-400">{rev.date}</p>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className="text-sm">{"⭐".repeat(rev.rating)}</span>
                          {rev.verified && (
                            <span className="text-xs" style={{ color: "#3DAA7A" }}>&#10003; Verificada</span>
                          )}
                        </div>
                      </div>
                      {rev.comment && <p className="text-sm text-gray-600">{rev.comment}</p>}
                    </div>
                  ))}
                </div>
              )}
            </details>
          </div>

          {/* WIDGET RESERVA */}
          <div className="lg:w-80 order-first lg:order-none">
            <div className="sticky top-24 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <BookingDate experienceId={id} dates={bookingDates} wanted={wanted} spots={sample?.spotsLeft ?? exp.max_capacity} initialPeople={Math.floor(Number(people)) || 1} />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
