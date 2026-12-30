// Reseñas del turista en la simulación: se guardan en este navegador
export type MyReview = { booking_id: string; rating: number; comment: string; date: string };

export const RATINGS = [["", ""], ["😞", "Malo"], ["😐", "Regular"], ["🙂", "Bueno"], ["😄", "Excelente"], ["🤩", "¡Grandioso!"]];

const KEY = "routa:reviews";
const SEED: MyReview[] = [
  { booking_id: "res-10", rating: 5, comment: "Todo salió a tiempo y el guía fue muy atento.", date: "2026-12-02" },
  { booking_id: "res-11", rating: 3, comment: "Bonito el lugar, pero faltó sombra.", date: "2026-11-15" },
];

export function listReviews(): MyReview[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null") ?? SEED;
  } catch {
    return SEED;
  }
}

export function saveReview(review: MyReview) {
  try {
    localStorage.setItem(KEY, JSON.stringify([review, ...listReviews().filter((r) => r.booking_id !== review.booking_id)]));
  } catch {}
}
