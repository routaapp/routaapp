// Punto de salida y alergias de una experiencia, en la simulación: en cookies
import { EXTRA_POINTS, MOCK_EXPERIENCES } from "@/lib/mock-experiences";

export const pointCookie = (expId: string) => `routa_point_${expId}`;
export const notesCookie = (expId: string) => `routa_notes_${expId}`;

/** Puntos de salida [hora, lugar] y cuál eligió el turista (el principal si no eligió) */
export function departurePoints(expId: string, choice?: string) {
  const e = MOCK_EXPERIENCES.find((x) => x.id === expId);
  const main = [e?.departureTime ?? "8:00 a. m.", e?.departurePoint ?? e?.location ?? ""];
  const points = [EXTRA_POINTS[e?.title ?? ""], main].filter(Boolean) as string[][];
  const chosen = points.find((p) => p[1] === choice) ?? main;
  return { points, time: chosen[0], place: chosen[1] };
}

export function savePoint(expId: string, place: string, notes: string) {
  const opts = "path=/; max-age=2592000";
  document.cookie = `${pointCookie(expId)}=${encodeURIComponent(place)}; ${opts}`;
  document.cookie = `${notesCookie(expId)}=${encodeURIComponent(notes.slice(0, 500))}; ${opts}`;
}
