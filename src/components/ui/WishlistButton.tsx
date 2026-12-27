"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface WishlistButtonProps {
  experienceId: string;
  /** "icon" = botón redondo con corazón (para galería). "text" = link de texto (para widget). */
  variant?: "icon" | "text";
}

export default function WishlistButton({ experienceId, variant = "icon" }: WishlistButtonProps) {
  const [saved, setSaved] = useState(false);
  const [wishlistId, setWishlistId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Cargar estado inicial desde Supabase
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) {
        setLoading(false);
        return;
      }
      const { data } = await (supabase as any)
        .from("user_wishlists")
        .select("id")
        .eq("user_id", user.id)
        .eq("experience_id", experienceId)
        .maybeSingle();

      if (data) {
        setSaved(true);
        setWishlistId(data.id);
      }
      setLoading(false);
    });
  }, [experienceId]);

  const toggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      router.push(`/login?redirect=/experiences/${experienceId}`);
      return;
    }

    if (saved && wishlistId) {
      // Quitar de wishlist
      setSaved(false);
      setWishlistId(null);
      await (supabase as any).from("user_wishlists").delete().eq("id", wishlistId);
    } else {
      // Agregar a wishlist
      const { data } = await (supabase as any)
        .from("user_wishlists")
        .insert({ user_id: user.id, experience_id: experienceId })
        .select("id")
        .single();
      setSaved(true);
      if (data) setWishlistId(data.id);
    }
  };

  if (variant === "text") {
    return (
      <button
        onClick={toggle}
        disabled={loading}
        className="flex items-center gap-2 text-sm font-medium transition-colors disabled:opacity-50"
        style={{ color: saved ? "#E8694A" : "var(--texto-3)" }}
        aria-label={saved ? "Quitar de guardados" : "Guardar tour"}
      >
        <span className="text-base">{saved ? "❤️" : "🤍"}</span>
        {saved ? "Guardado en tu lista" : "Guardar para después"}
      </button>
    );
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className="w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-all hover:scale-110 disabled:opacity-50"
      style={{
        backgroundColor: saved ? "#E8694A" : "var(--superficie)",
        border: saved ? "none" : "1px solid var(--borde)",
      }}
      aria-label={saved ? "Quitar de guardados" : "Guardar tour"}
      title={saved ? "Quitar de guardados" : "Guardar para después"}
    >
      <span className="text-lg leading-none">{saved ? "❤️" : "🤍"}</span>
    </button>
  );
}
