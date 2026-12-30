"use client";

import Link from "next/link";
import { useState } from "react";
import { useT } from "@/lib/lang";

interface ExperienceCardProps {
  id: string;
  title: string;
  location: string;
  price: number;
  rating?: number | null;
  reviews?: number;
  category: string;
  /** Emoji decorativo. Si no se pasa se usa uno basado en categoria. */
  emoji?: string;
  /** URL de la primera imagen real (Supabase Storage). Tiene prioridad sobre emoji. */
  imageUrl?: string | null;
  duration?: number;
  /** Hora de salida, ej. "7:00 a. m." */
  departureTime?: string;
  /** Punto de salida */
  departurePoint?: string;
  /** Lugares que quedan libres y cupo total de la salida */
  spotsLeft?: number;
  capacity?: number;
  badge?: string;
  providerName?: string;
  /** Destino del clic. Por defecto, el detalle de la experiencia. */
  href?: string;
}

const categoryColors: Record<string, string> = {
  aventura:    "#E8694A",
  cultural:    "#3DAA7A",
  gastronomia: "#F59E0B",
  naturaleza:  "#10B981",
  playa:       "#06B6D4",
  ciudad:      "#8B5CF6",
  noche:       "#F59E0B",
  otro:        "#6B7280",
};

const categoryEmojis: Record<string, string> = {
  aventura:    "&#127940;",
  cultural:    "&#127963;",
  gastronomia: "&#127869;",
  naturaleza:  "&#127807;",
  playa:       "&#127958;",
  ciudad:      "&#127961;",
  noche:       "&#127750;",
  otro:        "&#10024;",
};

// Aparece suavemente al cargar; mientras tanto se ve el color de fondo y, si falla, el emoji
function CardImage({ src, fallback }: { src: string; fallback: string }) {
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");
  if (state === "error") return <span dangerouslySetInnerHTML={{ __html: fallback }} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      ref={(img) => {
        if (img?.complete && img.naturalWidth) setState("ok");
      }}
      onLoad={() => setState("ok")}
      onError={() => setState("error")}
      className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${state === "ok" ? "opacity-100" : "opacity-0"}`}
    />
  );
}

export default function ExperienceCard({
  id, title, location, price, rating, reviews,
  category, emoji, imageUrl, duration, departureTime, departurePoint, spotsLeft, capacity, badge, providerName, href,
}: ExperienceCardProps) {
  const color = categoryColors[category] ?? "#6B7280";
  const resolvedEmoji = emoji ?? categoryEmojis[category] ?? "&#10024;";
  const [saved, setSaved] = useState(false);
  const t = useT();

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSaved(prev => !prev);
  };

  return (
    <Link href={href ?? `/experiences/${id}`} scroll={false}>
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:-translate-y-1.5 hover:border-[#3DAA7A] hover:shadow-[0_0_0_3px_#3DAA7A4D,0_10px_28px_#3DAA7A80] transition-all duration-300 cursor-pointer h-full flex flex-col">

        {/* Imagen */}
        <div
          className="h-48 flex items-center justify-center text-6xl relative overflow-hidden"
          style={{ backgroundColor: `${color}15` }}
        >
          {imageUrl
            ? <CardImage src={imageUrl} fallback={resolvedEmoji} />
            : <span dangerouslySetInnerHTML={{ __html: resolvedEmoji }} />}

          {badge && (
            <span
              className="absolute top-3 left-3 text-xs font-semibold px-2.5 py-1 rounded-full text-white"
              style={{ backgroundColor: color }}
            >
              {badge}
            </span>
          )}

          <button
            onClick={handleWishlist}
            className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-all hover:scale-110"
            style={{
              backgroundColor: saved ? "#C6EBDA" : "var(--superficie)",
              border: saved ? "none" : "1px solid var(--borde)",
            }}
            aria-label={saved ? t("Quitar de guardados", "Remove from saved") : t("Guardar tour", "Save tour")}
          >
            {saved && <span className="fueguito" aria-hidden="true" />}
            {saved ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#0F9D4A" aria-hidden="true"><path d="M12 21C5.5 16.2 2 12.6 2 8.6 2 5.7 4.3 3.5 7.1 3.5c2 0 3.8 1.100 4.900 2.800 1.100-1.700 2.900-2.800 4.900-2.800C19.700 3.500 22 5.700 22 8.600c0 4-3.500 7.600-10 12.400Z" /></svg>
            ) : (
              <span className="text-sm leading-none">🤍</span>
            )}
          </button>
        </div>

        {/* Info */}
        <div className="p-4 flex flex-col flex-1">
          {providerName && (
            <p className="text-xs text-gray-400 mb-0.5">{providerName}</p>
          )}
          <p className="font-semibold text-gray-900 leading-snug">{title}</p>
          <p className="text-sm text-gray-400 mt-1">&#128205; {location}</p>

          {(duration != null || departureTime || departurePoint) && (
            <div className="mt-2 space-y-1 text-xs text-gray-500">
              {duration != null && (
                <p>&#8987; {duration >= 24 ? `${Math.round(duration / 24)} ${duration < 48 ? t("día", "day") : t("días", "days")}` : duration >= 8 ? t("Día completo", "Full day") : `${duration} ${t("horas", "hours")}`}</p>
              )}
              {departureTime && <p>&#128340; {t("Fecha", "Date")}: {departureTime}</p>}
              {departurePoint && <p>&#128652; {t("Salida", "Departure")}: {departurePoint}</p>}
            </div>
          )}

          {spotsLeft != null && capacity != null && (
            <p
              className="mt-2 text-xs font-semibold"
              style={{ color: spotsLeft <= 3 ? "var(--aviso)" : "var(--verde-texto)" }}
            >
              &#128101; {spotsLeft === 0
                ? t("Agotado", "Sold out")
                : spotsLeft === 1
                  ? t(`Queda 1 lugar de ${capacity}`, `1 of ${capacity} spots left`)
                  : t(`Quedan ${spotsLeft} de ${capacity} lugares`, `${spotsLeft} of ${capacity} spots left`)}
            </p>
          )}

          <div className="flex items-center justify-between mt-auto pt-3">
            <p className="font-bold text-gray-900">
              <span className="text-lg">${price}</span>
              <span className="text-xs font-normal text-gray-400 ml-1">USD/{t("persona", "person")}</span>
            </p>
            {rating != null && (
              <span className="text-xs text-gray-500 flex items-center gap-1">
                &#11088; {Number(rating).toFixed(1)}
                {reviews != null && <span className="text-gray-300">({reviews})</span>}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
