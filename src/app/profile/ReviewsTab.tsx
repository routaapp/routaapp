"use client";

import { useState } from "react";
import Link from "next/link";
import { db } from "@/lib/mock/db";
import { RATINGS, listReviews } from "@/lib/mock/reviews";

export default function ReviewsTab() {
  const [reviews] = useState(listReviews);

  if (!reviews.length)
    return <p className="bg-white rounded-3xl border border-gray-100 p-12 text-center text-gray-500 shadow-sm">⭐ Todavía no has dejado reseñas</p>;

  return (
    <div className="space-y-3">
      {reviews.map((r) => {
        const b = db.bookings.find((x) => x.id === r.booking_id);
        const exp = db.experiences.find((x) => x.id === b?.experience_id);
        const agency = db.providers.find((x) => x.id === exp?.provider_id)?.business_name;
        return (
          <article key={r.booking_id} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-semibold text-gray-900">{exp?.title}</h2>
                <p className="text-sm text-gray-500">{agency}</p>
              </div>
              <Link href={`/reviews/new?booking=${r.booking_id}&from=resenas`} className="shrink-0 rounded-full border border-gray-200 px-3 py-1.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">✏️ Editar</Link>
            </div>
            <p className="mt-2 font-bold" style={{ color: "#F59E0B" }}>
              <span aria-label={`${r.rating} de 5 estrellas`}>{"★".repeat(r.rating)}<span className="text-gray-300">{"★".repeat(5 - r.rating)}</span></span>
              <span className="ml-2 text-sm text-gray-900">{RATINGS[r.rating][1]}</span>
            </p>
            {r.comment && <p className="mt-1 text-sm text-gray-600">{r.comment}</p>}
          </article>
        );
      })}
    </div>
  );
}
