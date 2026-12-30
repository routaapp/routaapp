import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/ui/Navbar";
import ExperienceCard from "@/components/ui/ExperienceCard";
import WishlistButton from "@/components/ui/WishlistButton";
import { getExperienceById } from "@/lib/api/experiences";
import { createClient } from "@/lib/supabase/server";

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

interface Props { params: Promise<{ id: string }> }

export default async function ExperienceDetailPage({ params }: Props) {
  const { id } = await params;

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
    const today = new Date();
    departures = [
      {
        id: "D001",
        date: new Date(today.getTime() + 3 * 86400000).toISOString().slice(0, 10),
        time: "07:00",
        price: exp.base_price,
        spots_left: 5,
      },
      {
        id: "D002",
        date: new Date(today.getTime() + 10 * 86400000).toISOString().slice(0, 10),
        time: "07:00",
        price: exp.base_price,
        spots_left: 12,
      },
    ];
  }

  const lowestPrice = departures.reduce((min, d) => Math.min(min, d.price), Infinity);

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

        {/* Galeria */}
        <div className="relative mb-8">
          <div className="grid grid-cols-4 grid-rows-2 gap-2 h-72 md:h-96 rounded-2xl overflow-hidden">
            {exp.images && exp.images.length > 0 ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <div className="col-span-2 row-span-2 overflow-hidden">
                  <img src={exp.images[0]} alt={exp.title} className="w-full h-full object-cover" />
                </div>
                {exp.images.slice(1, 4).map((img: string, i: number) => (
                  <div key={i} className="overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt={`${exp.title} ${i + 2}`} className="w-full h-full object-cover" />
                  </div>
                ))}
                {exp.images.length < 4 && Array.from({ length: 4 - exp.images.length }).map((_, i) => (
                  <div key={`empty-${i}`} className="flex items-center justify-center text-5xl" style={{ backgroundColor: "#3DAA7A15" }}>
                    {exp.emoji ? <span dangerouslySetInnerHTML={{ __html: exp.emoji }} /> : "🌿"}
                  </div>
                ))}
              </>
            ) : (
              <>
                <div className="col-span-2 row-span-2 flex items-center justify-center text-8xl" style={{ backgroundColor: "#6FCFAB30" }}>
                  {exp.emoji ? <span dangerouslySetInnerHTML={{ __html: exp.emoji }} /> : "🌿"}
                </div>
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex items-center justify-center text-5xl" style={{ backgroundColor: "#3DAA7A15" }}>
                    🌿
                  </div>
                ))}
              </>
            )}
          </div>
          <div className="absolute top-4 right-4">
            <WishlistButton experienceId={id} />
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">

          {/* INFO PRINCIPAL */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <span className="text-xs font-semibold px-3 py-1 rounded-full capitalize text-white" style={{ backgroundColor: "#3DAA7A" }}>
                {exp.category}
              </span>
              {exp.providers?.avg_rating && (
                <span className="text-xs text-gray-500">
                  &#11088; {exp.providers.avg_rating} &middot; {exp.providers.total_reviews} reseñas de la agencia
                </span>
              )}
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mb-2">{exp.title}</h1>
            <p className="text-gray-400 flex flex-wrap gap-4 text-sm mb-6">
              <span>&#128205; {exp.location}</span>
              <span>&#8987; {exp.duration_hours}h</span>
              <span>&#128101; Max {exp.max_capacity} personas</span>
            </p>

            {/* Proveedor */}
            <div className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-100 mb-6">
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl flex-shrink-0" style={{ backgroundColor: "#6FCFAB30" }}>
                🧭
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-gray-900 text-sm">{exp.providers?.business_name ?? "Proveedor"}</p>
                  {exp.providers?.is_verified && (
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium text-white flex-shrink-0" style={{ backgroundColor: "#3DAA7A" }}>
                      &#10003; Verificado
                    </span>
                  )}
                </div>
                {exp.providers?.avg_rating && (
                  <p className="text-xs text-gray-400 mt-0.5">
                    &#11088; <strong>{exp.providers.avg_rating}</strong> rating &middot; {exp.providers.total_reviews} reseñas
                  </p>
                )}
              </div>
              {exp.providers?.whatsapp && (
                <a
                  href={`https://wa.me/${exp.providers.whatsapp.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg text-white flex-shrink-0"
                  style={{ backgroundColor: "#25D366" }}
                >
                  WhatsApp
                </a>
              )}
            </div>

            {/* Descripcion */}
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Sobre esta experiencia</h2>
              {(exp.description || "").split("\n\n").map((p: string, i: number) => (
                p.trim() ? <p key={i} className="text-gray-600 leading-relaxed mb-3 text-sm">{p}</p> : null
              ))}
            </div>

            {/* Incluye / No incluye */}
            {(exp.includes?.length > 0 || exp.notIncludes?.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {exp.includes?.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">&#10003; Incluye</h3>
                    <ul className="space-y-2">
                      {exp.includes.map((item: string) => (
                        <li key={item} className="text-sm text-gray-600 flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">&bull;</span>{item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {exp.notIncludes?.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">&#10007; No incluye</h3>
                    <ul className="space-y-2">
                      {exp.notIncludes.map((item: string) => (
                        <li key={item} className="text-sm text-gray-500 flex items-start gap-2">
                          <span className="text-gray-300 mt-0.5">&bull;</span>{item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Reseñas */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  Reseñas{" "}
                  <span className="text-gray-400 font-normal">({reviews.length})</span>
                </h2>
                {exp.providers?.avg_rating && (
                  <div className="flex items-center gap-1.5 text-sm font-bold" style={{ color: "var(--verde-texto)" }}>
                    &#11088; {exp.providers.avg_rating}
                    <span className="text-xs font-normal text-gray-400">(agencia)</span>
                  </div>
                )}
              </div>

              <div className="rounded-xl p-3 mb-4 flex items-center gap-2"
                style={{ backgroundColor: "#3DAA7A0C", border: "1px solid #3DAA7A20" }}>
                <span className="text-sm">&#10003;</span>
                <p className="text-xs text-gray-600">
                  Solo turistas que reservaron y completaron el tour por Routa pueden dejar reseña.
                </p>
              </div>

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
            </div>
          </div>

          {/* WIDGET RESERVA */}
          <div className="lg:w-80">
            <div className="sticky top-24 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <p className="text-3xl font-bold text-gray-900 mb-1">
                Desde ${lowestPrice === Infinity ? exp.base_price : lowestPrice}
                <span className="text-base font-normal text-gray-400 ml-1">USD/persona</span>
              </p>
              <p className="text-xs text-gray-400 mb-5">Por persona · recibes 85%</p>

              {/* Salidas disponibles */}
              {departures.length > 0 ? (
                <div className="space-y-2 mb-5">
                  <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Fechas disponibles</p>
                  {departures.slice(0, 4).map(d => (
                    <div key={d.id} className="flex items-center justify-between text-sm p-2.5 rounded-xl border border-gray-100 hover:border-green-200 cursor-pointer transition-colors">
                      <span className="text-gray-700">{d.date}</span>
                      <span className="font-semibold text-gray-900">${d.price}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 mb-5">
                  <p className="text-sm text-gray-400">Sin fechas disponibles.</p>
                  <p className="text-xs text-gray-300 mt-1">Contacta al proveedor para consultar.</p>
                </div>
              )}

              <a
                href={exp.providers?.whatsapp
                  ? `https://wa.me/${exp.providers.whatsapp.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(`Hola, me interesa reservar el tour: ${exp.title}`)}`
                  : `mailto:${exp.providers?.email ?? ""}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full py-3 rounded-xl text-white text-sm font-semibold text-center"
                style={{ backgroundColor: "#3DAA7A" }}
              >
                Reservar ahora
              </a>

              <div className="mt-4 pt-4 border-t border-gray-100 space-y-2 text-xs text-gray-400">
                <div className="flex items-center gap-2"><span>&#128274;</span> Pago seguro</div>
                <div className="flex items-center gap-2"><span>&#11088;</span> Reseñas verificadas</div>
                <div className="flex items-center gap-2"><span>&#128205;</span> {exp.location}</div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
