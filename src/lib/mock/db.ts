// Datos inventados para revisar las pantallas. No se conectan a nada.
import { MOCK_EXPERIENCES } from "@/lib/mock-experiences";

type Row = Record<string, any>;

const day = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const stamp = (n: number) => new Date(Date.now() + n * 86400000).toISOString();

function build(): Record<string, Row[]> {
  const providers = [
    ["prov-1", "user-agencia", "Samaná Tours", "Samaná", true, 4.9, 128],
    ["prov-2", "user-2", "Sabores Colonial", "Santo Domingo", true, 4.7, 84],
    ["prov-3", "user-3", "Cabarete Surf", "Cabarete", false, 4.8, 61],
  ].map(([id, user_id, business_name, city, is_verified, avg_rating, total_reviews]) => ({
    id, user_id, business_name, city, is_verified, avg_rating, total_reviews,
    country: "República Dominicana", description: "Guías locales con salidas todas las semanas.",
    phone: "+1 809 000 0000", whatsapp: "+18090000000", email: "agencia@ejemplo.com",
    stripe_account_id: null, is_active: true, created_at: stamp(-200),
  }));

  const experiences = MOCK_EXPERIENCES.map((e, i) => ({
    id: e.id, provider_id: `prov-${(i % 3) + 1}`, title: e.title, category: e.category,
    location: `${e.location}, ${e.country}`, country: e.country,
    base_price: e.price, duration_hours: e.duration, max_capacity: e.capacity,
    // Las 3 últimas son de otras experiencias, solo para probar la galería
    images: [0, 1, 2, 3].flatMap((n) => MOCK_EXPERIENCES[(i + n) % MOCK_EXPERIENCES.length].imageUrl ?? []), is_active: i !== 5, times_activated: 30 - i,
    created_at: stamp(-100 + i),
    description: `${e.title}: salida desde ${e.departurePoint ?? e.location} con guía local.\n\nTexto de ejemplo para revisar el diseño de la descripción.`,
    includes: ["Guía local", "Transporte desde el punto de salida", "Agua"],
    notIncludes: ["Propinas", "Bebidas alcohólicas"],
  }));

  const departures = experiences.flatMap((x, i) =>
    [3, 10, 17].map((offset, k) => ({
      id: `dep-${i + 1}-${k + 1}`, experience_id: x.id, provider_id: x.provider_id,
      // la salida de la reserva pendiente va lejos: con menos de 15 días no hay pago parcial
      departure_date: day(i === 1 && k === 0 ? 45 : offset + (i % 4)), departure_time: "08:00:00", price_override: null,
      capacity: x.max_capacity,
      spots_taken: k === 0 ? x.max_capacity - MOCK_EXPERIENCES[i].spotsLeft : k,
      status: "active", notes: null, created_at: stamp(-10),
    })),
  );

  // [experiencia, traveler, personas, estado, hace cuántos días]
  const bookings = ([
    [0, "user-turista", 2, "confirmed", -2], [1, "user-turista", 4, "pending", -1],
    [3, "user-turista", 1, "completed", -30], [3, "user-9", 3, "confirmed", -5],
    [6, "user-8", 2, "cancelled", -12], [9, "user-7", 5, "confirmed", -3],
  ] as [number, string, number, string, number][]).map(([x, traveler_id, participants, status, ago], n) => {
    const exp = experiences[x];
    const total = exp.base_price * participants;
    return {
      id: `res-${n + 1}`, experience_id: exp.id, departure_id: `dep-${x + 1}-1`, provider_id: exp.provider_id,
      traveler_id, participants, status, total_amount: total, platform_fee: total * 0.15,
      provider_amount: total * 0.85, created_at: stamp(ago),
    };
  });

  // Unas pocas reservas más de Ana para jugar con el filtro de «Mis reservas»
  for (let n = 0; n < 10; n++) {
    const exp = experiences[n % experiences.length];
    const status = n < 3 ? "confirmed" : n < 7 ? "completed" : "cancelled";
    const ago = status === "confirmed" ? -(8 + n * 7) : 5 + n * 9;
    const participants = 1 + (n % 4);
    const total = exp.base_price * participants;
    departures.push({
      id: `dep-h-${n + 1}`, experience_id: exp.id, provider_id: exp.provider_id,
      departure_date: day(-ago), departure_time: "08:00:00", price_override: null,
      capacity: exp.max_capacity, spots_taken: participants,
      status: status === "confirmed" ? "full" : "completed", notes: null, created_at: stamp(-ago - 15),
    });
    bookings.push({
      id: `res-${n + 7}`, experience_id: exp.id, departure_id: `dep-h-${n + 1}`, provider_id: exp.provider_id,
      traveler_id: "user-turista", participants, status, total_amount: total, platform_fee: total * 0.15,
      provider_amount: total * 0.85, created_at: stamp(-Math.abs(ago) - 10),
    });
  }

  // Una reserva a cuotas para Samaná Tours; va lejos para que admita pago parcial
  departures.push({
    id: "dep-p-1", experience_id: experiences[0].id, provider_id: experiences[0].provider_id,
    departure_date: day(45), departure_time: "08:00:00", price_override: null,
    capacity: experiences[0].max_capacity, spots_taken: 3,
    status: "active", notes: null, created_at: stamp(-10),
  });
  bookings.push({
    id: "res-17", experience_id: experiences[0].id, departure_id: "dep-p-1", provider_id: experiences[0].provider_id,
    traveler_id: "user-6", participants: 3, status: "pending", total_amount: experiences[0].base_price * 3,
    platform_fee: experiences[0].base_price * 3 * 0.15, provider_amount: experiences[0].base_price * 3 * 0.85, created_at: stamp(0),
  });

  // Nombres de ejemplo de quien reserva
  const names: Record<string, string> = { "user-turista": "Ana Turista", "user-6": "Carlos Peña", "user-7": "Laura Gómez", "user-8": "Pedro Santana", "user-9": "María Rosario" };
  bookings.forEach((b: Row) => { b.traveler_name = names[b.traveler_id]; });

  const reviews = ["Muy puntuales y el guía sabía mucho.", "Volvería con la familia.", "Buena experiencia, faltó sombra."].map(
    (comment, i) => ({
      id: `rev-${i + 1}`, provider_id: "prov-1", experience_id: "mock-1", traveler_id: "user-9",
      booking_id: "res-3", rating: i === 2 ? 4 : 5, comment, created_at: stamp(-20 * (i + 1)),
    }),
  );

  const user_wishlists = ["mock-1", "mock-3", "mock-8"].map((experience_id, i) => ({
    id: `fav-${i + 1}`, user_id: "user-turista", experience_id, created_at: stamp(-i),
  }));

  return { providers, experiences, departures, bookings, reviews, user_wishlists };
}

export const db = build();
