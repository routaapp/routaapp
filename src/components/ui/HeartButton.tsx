"use client";

import { useT } from "@/lib/lang";

/** El corazón de guardar: el mismo en las tarjetas y en el perfil */
export default function HeartButton({ saved, onClick }: { saved: boolean; onClick: (e: React.MouseEvent) => void }) {
  const t = useT();
  return (
    <button
      type="button"
      onClick={onClick}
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
  );
}
