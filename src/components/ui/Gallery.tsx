"use client";

import { useEffect, useRef, useState } from "react";

interface Props { images: string[]; title: string; emoji?: string | null }

export default function Gallery({ images, title, emoji }: Props) {
  const [index, setIndex] = useState<number | null>(null);
  const touchX = useRef(0);
  const strip = useRef<HTMLDivElement>(null);
  // Pasa a la foto anterior o siguiente; al final vuelve a la primera
  const slide = (step: number) => {
    const el = strip.current;
    if (!el) return;
    const next = (Math.round(el.scrollLeft / el.clientWidth) + step + images.length) % images.length;
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };
  const open = index !== null;
  const move = (step: number) => setIndex((i) => (i === null ? i : (i + step + images.length) % images.length));

  // Teclado (Esc y flechas) y página quieta mientras la foto está en grande
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowLeft") move(-1);
      if (e.key === "ArrowRight") move(1);
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const fallback = emoji ? <span dangerouslySetInnerHTML={{ __html: emoji }} /> : "🌿";
  const photo = (i: number) => (
    <button type="button" onClick={() => setIndex(i)} aria-label={`Ver foto ${i + 1} en grande`} className="w-full h-full cursor-pointer">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={images[i]} alt={`${title} ${i + 1}`} loading={i ? "lazy" : undefined} className="w-full h-full object-cover hover:opacity-90 transition-opacity" />
    </button>
  );

  return (
    <>
      {/* Móvil: una sola foto; se cambia deslizando o con las flechas */}
      <div className="md:hidden relative">
        <div ref={strip} className="flex h-72 overflow-x-auto snap-x snap-mandatory rounded-2xl [scrollbar-width:none]">
          {(images.length ? images : [""]).map((src, i) => (
            <div key={i} className="w-full shrink-0 snap-center snap-always overflow-hidden flex items-center justify-center text-8xl" style={{ backgroundColor: "#6FCFAB30" }}>
              {src ? photo(i) : fallback}
            </div>
          ))}
        </div>
        {images.length > 1 && ([[-1, "‹", "Foto anterior", "left-2"], [1, "›", "Foto siguiente", "right-2"]] as const).map(([step, icon, label, side]) => (
          <button key={step} type="button" onClick={() => slide(step)} aria-label={label} className={`absolute top-1/2 -translate-y-1/2 ${side} w-10 h-10 pb-1 rounded-full text-2xl text-white cursor-pointer`} style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
            {icon}
          </button>
        ))}
      </div>

      <div className="hidden md:grid grid-cols-4 grid-rows-2 gap-2 h-96 rounded-2xl overflow-hidden">
        <div className="col-span-2 row-span-2 overflow-hidden flex items-center justify-center text-8xl" style={{ backgroundColor: "#6FCFAB30" }}>
          {images[0] ? photo(0) : fallback}
        </div>
        {[1, 2, 3].map((i) => (
          <div key={i} className={`overflow-hidden flex items-center justify-center text-5xl ${i === 3 ? "col-span-2" : ""}`} style={{ backgroundColor: "#3DAA7A15" }}>
            {images[i] ? photo(i) : "🌿"}
          </div>
        ))}
      </div>

      {index !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Fotos de ${title}`}
          className="fixed inset-0 z-[100] flex items-center justify-center"
          style={{ backgroundColor: "rgba(0,0,0,0.92)" }}
          onClick={() => setIndex(null)}
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 40) move(dx > 0 ? -1 : 1);
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images[index]} alt={`${title} ${index + 1}`} className="max-w-[90vw] max-h-[85vh] object-contain" onClick={(e) => e.stopPropagation()} />
          <button type="button" autoFocus onClick={() => setIndex(null)} aria-label="Cerrar" className="absolute top-4 right-4 w-10 h-10 text-2xl text-white cursor-pointer">✕</button>
          {images.length > 1 && (
            <>
              <button type="button" onClick={(e) => { e.stopPropagation(); move(-1); }} aria-label="Foto anterior" className="absolute left-2 md:left-6 w-12 h-12 text-4xl text-white cursor-pointer">‹</button>
              <button type="button" onClick={(e) => { e.stopPropagation(); move(1); }} aria-label="Foto siguiente" className="absolute right-2 md:right-6 w-12 h-12 text-4xl text-white cursor-pointer">›</button>
              <p className="absolute bottom-4 text-sm text-white">{index + 1} / {images.length}</p>
            </>
          )}
        </div>
      )}
    </>
  );
}
