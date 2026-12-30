"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Panel } from "@/components/ui/Draft";
import { RATINGS, listReviews, saveReview } from "@/lib/mock/reviews";

export default function ReviewForm({ bookingId, returnTo }: { bookingId: string; returnTo: string }) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const r = listReviews().find((x) => x.booking_id === bookingId);
    if (!r) return;
    setRating(r.rating);
    setComment(r.comment);
    setEditing(true);
  }, [bookingId]);

  const shown = hover || rating;

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        saveReview({ booking_id: bookingId, rating, comment: comment.trim(), date: new Date().toLocaleDateString("en-CA") });
        router.replace(returnTo);
      }}
    >
      <Panel title="Tu calificación">
        <div className="flex flex-col items-center gap-2">
          <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" aria-label={`${n} estrellas: ${RATINGS[n][1]}`} aria-pressed={rating === n} onMouseEnter={() => setHover(n)} onClick={() => setRating(n)} className="text-5xl leading-none transition-transform hover:scale-125" style={{ color: n <= shown ? "#F59E0B" : "#D1D5DB" }}>
                ★
              </button>
            ))}
          </div>
          <p aria-live="polite" className="h-7 text-lg font-bold text-gray-900">{shown ? `${RATINGS[shown][0]} ${RATINGS[shown][1]}` : ""}</p>
        </div>
      </Panel>
      <Panel title="Cuéntalo">
        <div className="mb-3 flex flex-wrap gap-2">
          {["Buen guía", "Puntual", "Volvería"].map((chip) => {
            const on = comment.includes(`${chip}.`);
            return (
              <button key={chip} type="button" aria-pressed={on} onClick={() => setComment(on ? comment.split(`${chip}.`).join("").replace(/ {2,}/g, " ").trim() : `${comment.trim()} ${chip}.`.trim())} className="rounded-full border px-4 py-1.5 text-sm font-medium cursor-pointer" style={on ? { borderColor: "#3DAA7A", backgroundColor: "#3DAA7A", color: "white" } : { borderColor: "#3DAA7A66", color: "#2B5E41" }}>
                {chip}
              </button>
            );
          })}
        </div>
        <textarea rows={4} value={comment} onChange={(e) => setComment(e.target.value)} aria-label="Tu reseña" placeholder="¿Qué fue lo mejor? ¿Qué mejorarías?" className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-1 focus:ring-green-400" />
      </Panel>
      <button disabled={!rating} className="w-full py-3.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50" style={{ backgroundColor: "#E8694A" }}>
        {editing ? "Guardar cambios" : "Publicar reseña"}
      </button>
    </form>
  );
}
