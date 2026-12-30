import Link from "next/link";
import Draft, { Panel } from "@/components/ui/Draft";
import { db } from "@/lib/mock/db";

export default async function Agency({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = db.providers.find((x) => x.id === id) ?? db.providers[0];
  const tours = db.experiences.filter((x) => x.provider_id === p.id && x.is_active).slice(0, 4);
  const reviews = db.reviews.filter((x) => x.provider_id === p.id);
  return (
    <Draft title={p.business_name} subtitle={`${p.city} · ⭐ ${p.avg_rating} (${p.total_reviews} reseñas)${p.is_verified ? " · ✓ Verificada" : ""}`}>
      <Panel><p className="text-sm text-gray-600">{p.description}</p></Panel>
      <Panel title="Sus experiencias">
        <ul className="divide-y divide-gray-50">
          {tours.map((t) => (
            <li key={t.id}>
              <Link href={`/experiences/${t.id}`} className="flex justify-between py-2 text-sm text-gray-700">
                <span>{t.title}</span><strong>${t.base_price}</strong>
              </Link>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="Reseñas verificadas">
        {reviews.length === 0 ? <p className="text-sm text-gray-400">Aún no tiene reseñas.</p> : reviews.map((r) => (
          <p key={r.id} className="text-sm text-gray-600 py-1">{"⭐".repeat(r.rating)} {r.comment}</p>
        ))}
      </Panel>
    </Draft>
  );
}
