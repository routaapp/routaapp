import { notFound } from "next/navigation";
import Navbar from "@/components/ui/Navbar";
import BackButton from "@/components/ui/BackButton";
import AgencyTours from "./AgencyTours";
import MessageButton from "@/components/ui/MessageButton";
import { db } from "@/lib/mock/db";
import { MOCK } from "@/lib/mock/flag";

const stars = (n: number) => (
  <span aria-label={`${n} de 5 estrellas`} style={{ color: "#F59E0B" }}>{"★".repeat(n)}<span className="text-gray-300">{"★".repeat(5 - n)}</span></span>
);

export default async function Agency({ params }: { params: Promise<{ id: string }> }) {
  if (!MOCK) notFound(); // borrador: no existe fuera de la simulación
  const { id } = await params;
  const p = db.providers.find((x) => x.id === id) ?? db.providers[0];
  const tours = db.experiences.filter((x) => x.provider_id === p.id && x.is_active);
  const reviews = db.reviews.filter((x) => x.provider_id === p.id);
  const initials = String(p.business_name).split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const stats = [["⭐", p.avg_rating, "Calificación"], ["💬", p.total_reviews, "Reseñas"], ["🧭", tours.length, "Experiencias"]];

  return (
    <div style={{ backgroundColor: "var(--fondo)", minHeight: "100vh" }}>
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-8">
        <section className="rounded-3xl overflow-hidden bg-white shadow-lg">
          <div className="relative h-44 sm:h-56" style={{ background: "linear-gradient(120deg, #2B5E41, #3DAA7A 55%, #E8694A)" }}>
            {tours[0]?.images?.[0] && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={tours[0].images[0]} alt="" className="absolute inset-0 w-full h-full object-cover" />
            )}
            <div className="absolute inset-0" style={{ background: "linear-gradient(to top, #2B5E41CC, transparent 70%)" }} />
            <div className="absolute top-4 left-4"><BackButton /></div>
          </div>

          <div className="px-5 pb-6 text-center">
            <div className="relative -mt-12 mx-auto flex w-24 h-24 items-center justify-center rounded-full border-4 border-white text-2xl font-bold text-white shadow-lg" style={{ background: "linear-gradient(135deg, #3DAA7A, #2B5E41)" }}>
              {initials}
            </div>
            <h1 className="mt-3 flex items-center justify-center gap-2 text-2xl sm:text-3xl font-bold text-gray-900">
              {p.business_name}
              {p.is_verified && <span title="Agencia verificada" aria-label="Verificada" className="flex w-6 h-6 shrink-0 items-center justify-center rounded-full text-sm text-white" style={{ backgroundColor: "#3DAA7A" }}>✓</span>}
            </h1>
            <p className="mt-1 text-sm text-gray-500">📍 {p.city}, {p.country}</p>
            <p className="mt-3 mx-auto max-w-md text-sm text-gray-600">{p.description}</p>

            <dl className="mt-5 grid grid-cols-3 gap-3 max-w-md mx-auto">
              {stats.map(([icon, value, label]) => (
                <div key={label} className="rounded-2xl p-3" style={{ backgroundColor: "#3DAA7A14" }}>
                  <dt className="text-xs text-gray-500">{label}</dt>
                  <dd className="mt-1 text-lg font-bold text-gray-900"><span aria-hidden="true">{icon} </span>{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {p.whatsapp && (
                <a href={`https://wa.me/${String(p.whatsapp).replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white shadow-md transition-transform hover:scale-105" style={{ backgroundColor: "#25D366" }}>
                  💬 Escribir por WhatsApp
                </a>
              )}
              <MessageButton />
            </div>
          </div>
        </section>

        <section>
          <h2 className="mb-4 text-xl font-bold text-gray-900">Sus experiencias 🌴</h2>
          <AgencyTours ids={tours.map((t) => t.id)} />
        </section>

        <section>
          <h2 className="mb-4 text-xl font-bold text-gray-900">Lo que dicen los viajeros 💚</h2>
          {reviews.length === 0 ? (
            <p className="rounded-2xl bg-white p-8 text-center text-sm text-gray-500 shadow-sm">Todavía no tiene reseñas. ¡Sé el primero en contarlo!</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-3">
              {reviews.map((r) => (
                <article key={r.id} className="rounded-2xl bg-white p-5 shadow-sm border border-gray-100">
                  <p className="text-lg">{stars(r.rating)}</p>
                  <p className="mt-2 text-sm text-gray-700">“{r.comment}”</p>
                  <p className="mt-3 text-xs text-gray-400">Viaje verificado · {new Date(r.created_at).toLocaleDateString("es-DO", { month: "long", year: "numeric" })}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
