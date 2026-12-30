"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/ui/Navbar";
import { createClient } from "@/lib/supabase/client";
import InfoTab, { type Profile } from "./InfoTab";
import BookingsTab, { type Booking } from "./BookingsTab";
import SavedTab, { type Saved } from "./SavedTab";
import Avatar from "./Avatar";
import ReviewsTab from "./ReviewsTab";
import { MOCK } from "@/lib/mock/flag";
import { listReviews } from "@/lib/mock/reviews";
import { paidCookie, paymentState } from "@/lib/mock/payments";

// En la simulación, una reserva pendiente ya pagada completa se muestra confirmada
function withPayments(list: Booking[]) {
  if (!MOCK) return list;
  return list.map((b) => {
    const cookie = document.cookie.match(new RegExp(`${paidCookie(b.id)}=(\\d+)`))?.[1];
    const trip = b.departures?.departure_date;
    const done = b.status === "pending" && trip && paymentState(b.total_amount, b.created_at, trip, cookie).done;
    return done ? { ...b, status: "confirmed" as const } : b;
  });
}

type Tab = "info" | "reservas" | "guardados" | "resenas";

function Empty({ icon, title }: { icon: string; title: string }) {
  return (
    <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center shadow-sm">
      <p className="text-5xl mb-3">{icon}</p>
      <h2 className="text-lg font-semibold text-gray-900 mb-5">{title}</h2>
      <Link href="/experiences" className="inline-block px-6 py-2.5 rounded-full text-white text-sm font-semibold" style={{ backgroundColor: "#3DAA7A" }}>
        Explorar experiencias
      </Link>
    </div>
  );
}

function ProfileView() {
  const router = useRouter();
  const query = useSearchParams().get("tab");
  const tab: Tab = query === "reservas" || query === "guardados" || (MOCK && query === "resenas") ? query : "info";
  const [profile, setProfile] = useState<Profile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [saved, setSaved] = useState<Saved[]>([]);
  const [photo, setPhoto] = useState("");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) { router.replace("/login"); return; }
      if (user.user_metadata?.role === "provider") { router.replace("/dashboard/profile"); return; }
      const [b, w] = await Promise.all([
        supabase.from("bookings")
          .select("id, status, total_amount, participants, created_at, departures(departure_date), experiences(title, location, images)")
          .eq("traveler_id", user.id).order("created_at", { ascending: false }),
        supabase.from("user_wishlists")
          .select("id, experiences(id, title, location, base_price, images)")
          .eq("user_id", user.id).order("created_at", { ascending: false }),
      ]);
      setBookings(withPayments((b.data as unknown as Booking[]) ?? []));
      setSaved((w.data as unknown as Saved[]) ?? []);
      const m = user.user_metadata ?? {};
      setPhoto(m.avatar_url ?? "");
      setProfile({
        name: m.full_name ?? "", email: user.email ?? "", phone: m.phone ?? "",
        country: m.country ?? "República Dominicana", bio: m.bio ?? "",
      });
    });
  }, [router]);

  async function toggleSaved(experienceId: string) {
    const item = saved.find((i) => i.experiences?.id === experienceId);
    if (!item) return;
    setSaved((prev) => prev.map((i) => (i === item ? { ...i, off: !item.off } : i)));
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    if (item.off) await supabase.from("user_wishlists").insert({ user_id: user.id, experience_id: experienceId } as never);
    else await supabase.from("user_wishlists").delete().eq("user_id", user.id).eq("experience_id", experienceId);
  }

  if (!profile) return null;

  const name = profile.name || profile.email;
  const initials = name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  const tabs: [Tab, string, string, string, number | null][] = [
    ["info", "😎", "Mi info", "#2B5E41", null],
    ["reservas", "🎒", "Mis reservas", "#E8694A", bookings.length],
    ["guardados", "💚", "Guardados", "#3DAA7A", saved.filter((i) => !i.off).length],
  ];
  // Las reseñas todavía solo existen en la simulación
  if (MOCK) tabs.push(["resenas", "⭐", "Mis reseñas", "#D97706", listReviews().length]);

  return (
    <div style={{ backgroundColor: "var(--fondo)", minHeight: "100vh" }}>
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="rounded-3xl p-6 flex items-center gap-4 text-white shadow-lg" style={{ background: "linear-gradient(120deg, #2B5E41, #3DAA7A 55%, #E8694A)" }}>
          <Avatar src={photo} initials={initials} onChange={setPhoto} />
          <div className="min-w-0">
            <h1 className="text-2xl font-bold truncate">¡Hola, {name.split(" ")[0]}! 👋</h1>
            <p className="text-sm opacity-90">¿Cuál es la próxima aventura? 🌴</p>
          </div>
        </div>

        <div role="tablist" className={`grid gap-3 my-5 ${MOCK ? "grid-cols-2 md:grid-cols-4" : "grid-cols-3"}`}>
          {tabs.map(([id, icon, label, color, count]) => {
            const on = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => {
                  if (id !== tab) setSaved((prev) => prev.filter((i) => !i.off));
                  window.history.replaceState(null, "", id === "info" ? "/profile" : `/profile?tab=${id}`);
                }}
                className={`relative rounded-2xl border-2 p-3 flex flex-col items-center gap-1 text-sm font-bold transition-all duration-300 ${on ? "text-white -translate-y-1 shadow-lg" : "bg-white text-gray-700 hover:-translate-y-0.5"}`}
                style={{ borderColor: color, backgroundColor: on ? color : undefined }}
              >
                <span className={`text-3xl transition-transform duration-300 ${on ? "scale-125 -rotate-6" : ""}`} aria-hidden="true">{icon}</span>
                {label}
                {count != null && (
                  <span className="absolute -top-2 -right-2 min-w-6 h-6 px-1.5 rounded-full text-xs flex items-center justify-center text-white border-2 border-white" style={{ backgroundColor: "#F59E0B" }}>{count}</span>
                )}
              </button>
            );
          })}
        </div>

        <div key={tab} role="tabpanel" className="card-fade">
          {tab === "info" && <InfoTab profile={profile} onChange={setProfile} />}
          {tab === "reservas" && (bookings.length ? <BookingsTab bookings={bookings} /> : <Empty icon="🗺️" title="Todavía no tienes reservas" />)}
          {tab === "resenas" && <ReviewsTab />}
          {tab === "guardados" && (saved.length ? <SavedTab items={saved} onToggle={toggleSaved} /> : <Empty icon="🤍" title="Todavía no tienes guardados" />)}
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense>
      <ProfileView />
    </Suspense>
  );
}
