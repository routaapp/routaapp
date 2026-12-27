"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/ui/Navbar";
import { createClient } from "@/lib/supabase/client";

type BookingStatus = "confirmed" | "pending" | "completed" | "cancelled";
const STATUS_STYLES: Record<BookingStatus, { label: string; bg: string; color: string }> = {
  confirmed: { label: "Confirmada", bg: "var(--ok-bg)",  color: "var(--ok)" },
  pending:   { label: "Pendiente",  bg: "var(--aviso-bg)",  color: "var(--aviso)" },
  completed: { label: "Completada", bg: "var(--gris-bg)",  color: "var(--texto-2)" },
  cancelled: { label: "Cancelada",  bg: "var(--error-bg)",  color: "var(--error)" },
};

type Booking = {
  id: string;
  status: BookingStatus;
  total_amount: number;
  participants: number;
  created_at: string;
  departures: {
    departure_date: string;
    departure_time: string | null;
  } | null;
  experiences: {
    title: string;
    location: string;
    duration_hours: number;
  } | null;
};

export default function BookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) { router.replace("/login"); return; }
      const { data } = await supabase
        .from("bookings")
        .select("id, status, total_amount, participants, created_at, departures(departure_date, departure_time), experiences(title, location, duration_hours)")
        .eq("traveler_id", user.id)
        .order("created_at", { ascending: false });
      setBookings((data as unknown as Booking[]) ?? []);
      setLoading(false);
    });
  }, [router]);

  if (loading) return null;

  return (
    <div style={{ backgroundColor: "var(--fondo)", minHeight: "100vh" }}>
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/profile" className="text-gray-400 hover:text-gray-600 text-sm">Mi perfil</Link>
          <span className="text-gray-300">/</span>
          <h1 className="text-2xl font-bold text-gray-900">Mis reservas</h1>
        </div>

        {bookings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
            <p className="text-4xl mb-4">📅</p>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Sin reservas todavia</h2>
            <p className="text-gray-400 text-sm mb-6">Cuando reserves una experiencia aparecera aqui.</p>
            <Link href="/experiences" className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold" style={{ backgroundColor: "#3DAA7A" }}>
              Explorar experiencias
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map(b => {
              const status = STATUS_STYLES[b.status] ?? STATUS_STYLES.pending;
              return (
                <div key={b.id} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{b.experiences?.title ?? "Experiencia"}</h3>
                      <p className="text-sm text-gray-400 mt-0.5">{b.experiences?.location}</p>
                      <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-600">
                        {b.departures?.departure_date && (
                          <span>{new Date(b.departures.departure_date).toLocaleDateString("es-DO", { day: "numeric", month: "long", year: "numeric" })}</span>
                        )}
                        <span>{b.participants} persona{b.participants !== 1 ? "s" : ""}</span>
                        <span className="font-semibold" style={{ color: "#3DAA7A" }}>${b.total_amount}</span>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold shrink-0" style={{ backgroundColor: status.bg, color: status.color }}>
                      {status.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
