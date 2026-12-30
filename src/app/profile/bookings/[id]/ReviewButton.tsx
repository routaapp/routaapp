"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Draft";
import { listReviews } from "@/lib/mock/reviews";

export default function ReviewButton({ bookingId }: { bookingId: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => setDone(listReviews().some((r) => r.booking_id === bookingId)), [bookingId]);
  return <Button secondary href={`/reviews/new?booking=${bookingId}`}>{done ? "✏️ Editar mi reseña" : "Dejar reseña"}</Button>;
}
