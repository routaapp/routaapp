import Draft from "@/components/ui/Draft";
import { redirect } from "next/navigation";
import ReviewForm from "./ReviewForm";
import { db } from "@/lib/mock/db";

export default async function NewReview({ searchParams }: { searchParams: Promise<{ booking?: string; from?: string }> }) {
  const { booking, from } = await searchParams;
  // Solo se reseñan reservas propias y completadas
  const own = db.bookings.filter((x) => x.traveler_id === "user-turista" && x.status === "completed");
  const b = booking ? own.find((x) => x.id === booking) : own[0];
  if (!b) redirect("/profile?tab=reservas");
  const exp = db.experiences.find((x) => x.id === b.experience_id)!;
  const agency = db.providers.find((x) => x.id === exp.provider_id)?.business_name;
  return (
    <Draft title="¿Cómo te fue?" subtitle={`${exp.title} · ${agency}`} back={from === "resenas" ? "/profile?tab=resenas" : `/profile/bookings/${b.id}`}>
      <ReviewForm key={b.id} bookingId={b.id} returnTo={from === "resenas" ? "/profile?tab=resenas" : `/profile/bookings/${b.id}?ok=resena`} />
    </Draft>
  );
}
