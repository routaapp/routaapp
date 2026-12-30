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
  // Solo al guardar con un clic, no al cargar la página
  const [burst, setBurst] = useState(false);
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
      setBurst(false);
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
      setBurst(true);
      if (data) setWishlistId(data.id);
    }
  };

  if (variant === "text") {
    return (
      <button
        onClick={toggle}
        disabled={loading}
        className="flex items-center gap-2 text-sm font-medium transition-colors disabled:opacity-50"
        style={{ color: saved ? "var(--verde-texto)" : "var(--texto-3)" }}
        aria-label={saved ? "Quitar de guardados" : "Guardar tour"}
      >
        <span className="text-base">{saved ? "💚" : "🤍"}</span>
        {saved ? "Guardado en tu lista" : "Guardar para después"}
      </button>
    );
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className="relative w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-all hover:scale-110 disabled:opacity-50"
      style={{
        backgroundColor: saved ? "#C6EBDA" : "var(--superficie)",
        border: saved ? "none" : "1px solid var(--borde)",
      }}
      aria-label={saved ? "Quitar de guardados" : "Guardar tour"}
      title={saved ? "Quitar de guardados" : "Guardar para después"}
    >
      {burst && <span className="fueguito" aria-hidden="true" />}
      {saved ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#0F9D4A" aria-hidden="true"><path d="M12 21C5.5 16.2 2 12.6 2 8.6 2 5.7 4.3 3.5 7.1 3.5c2 0 3.8 1.100 4.900 2.800 1.100-1.700 2.900-2.800 4.900-2.800C19.700 3.500 22 5.700 22 8.600c0 4-3.500 7.600-10 12.400Z" /></svg>
            ) : (
              <span className="text-lg leading-none">🤍</span>
            )}
    </button>
  );
}
