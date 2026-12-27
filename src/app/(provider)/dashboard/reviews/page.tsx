import { createClient } from "@/lib/supabase/server";

export default async function DashboardReviewsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: provider } = await (supabase as any)
    .from("providers")
    .select("id, avg_rating, total_reviews")
    .eq("user_id", user!.id)
    .single();

  let reviews: any[] = [];
  if (provider) {
    const { data } = await (supabase as any)
      .from("reviews")
      .select("id, rating, comment, created_at, experience_id, experiences(title)")
      .eq("provider_id", provider.id)
      .order("created_at", { ascending: false });
    reviews = data ?? [];
  }

  const avgRating = provider?.avg_rating
    ? provider.avg_rating.toFixed(1)
    : reviews.length
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  const totalReviews = provider?.total_reviews ?? reviews.length;

  const byTour: Record<string, number> = {};
  reviews.forEach(r => {
    const title = r.experiences?.title ?? "—";
    byTour[title] = (byTour[title] ?? 0) + 1;
  });

  const starCounts = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
    pct: reviews.length ? Math.round((reviews.filter(r => r.rating === star).length / reviews.length) * 100) : 0,
  }));

  return (
    <>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reseñas de tu agencia</h1>
          <p className="text-gray-400 text-sm mt-0.5">
            {totalReviews} reseña{totalReviews !== 1 ? "s" : ""} verificada{totalReviews !== 1 ? "s" : ""}
            {avgRating ? ` · ⭐ ${avgRating} rating de agencia` : ""}
          </p>
        </div>
      </div>

      {/* Banner */}
      <div className="rounded-2xl p-4 mb-6 flex gap-3 items-start"
        style={{ backgroundColor: "#3DAA7A0D", border: "1px solid #3DAA7A25" }}>
        <span className="text-lg flex-shrink-0">✓</span>
        <div>
          <p className="text-sm font-semibold" style={{ color: "var(--verde-texto)" }}>Reseñas 100% verificadas</p>
          <p className="text-sm text-gray-600 mt-0.5">
            Solo turistas que reservaron y pagaron por Routa pueden dejar reseña.
            El rating es de tu <strong>agencia completa</strong> — se acumula con cada tour.
          </p>
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm py-16 text-center">
          <p className="text-4xl mb-4">⭐</p>
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Aún no tienes reseñas</h2>
          <p className="text-gray-400 text-sm max-w-sm mx-auto">
            Cuando un turista complete un tour y deje su opinión, aparecerá aquí.
          </p>
        </div>
      ) : (
        <>
          {/* Rating de la agencia */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm mb-6">
            <div className="flex items-start gap-8 flex-wrap">
              <div className="text-center">
                <p className="text-6xl font-bold" style={{ color: "var(--verde-texto)" }}>{avgRating}</p>
                <p className="text-yellow-400 text-xl mt-2">{"⭐".repeat(Math.round(parseFloat(avgRating!)))}</p>
                <p className="text-xs text-gray-400 mt-2">Rating de agencia</p>
                <p className="text-xs text-gray-400">{totalReviews} reseña{totalReviews !== 1 ? "s" : ""}</p>
              </div>
              <div className="flex-1 space-y-2 min-w-40">
                {starCounts.map(({ star, count, pct }) => (
                  <div key={star} className="flex items-center gap-2 text-xs text-gray-500">
                    <span className="w-6">{star}⭐</span>
                    <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: "#3DAA7A" }} />
                    </div>
                    <span className="w-6 text-right">{count}</span>
                  </div>
                ))}
              </div>
              {Object.keys(byTour).length > 0 && (
                <div className="min-w-48">
                  <p className="text-xs font-semibold text-gray-500 uppercase mb-3">Por tour</p>
                  <div className="space-y-2">
                    {Object.entries(byTour).map(([tour, count]) => (
                      <div key={tour} className="flex items-center justify-between gap-4">
                        <p className="text-xs text-gray-700 truncate max-w-36">{tour}</p>
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: "#6FCFAB20", color: "var(--verde-texto)" }}>
                          {count} reseña{count !== 1 ? "s" : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Lista de reseñas */}
          <div className="space-y-4">
            {reviews.map((review: any) => (
              <div key={review.id} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0"
                      style={{ backgroundColor: "#6FCFAB20", color: "var(--verde-texto)" }}>
                      🌎
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">Turista verificado</p>
                      <p className="text-xs text-gray-400">{new Date(review.created_at).toLocaleDateString("es-DO")}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                    <div className="text-yellow-400 text-sm">{"⭐".repeat(review.rating)}</div>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: "var(--ok-bg)", color: "var(--ok)" }}>
                      ✓ Verificada
                    </span>
                  </div>
                </div>
                {review.comment && (
                  <p className="text-gray-600 text-sm leading-relaxed mb-3">{review.comment}</p>
                )}
                <div className="flex items-center gap-2 pt-3 border-t border-gray-50">
                  <span className="text-xs text-gray-400">Tour:</span>
                  <span className="text-xs font-medium px-2.5 py-1 rounded-full"
                    style={{ backgroundColor: "#6FCFAB15", color: "var(--verde-texto)" }}>
                    🗺️ {review.experiences?.title ?? "—"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
  </>
);
}
