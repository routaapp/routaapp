"use client";

import { createClient } from "@/lib/supabase/client";
import { MOCK } from "@/lib/mock/flag";

// Recorta la foto en cuadrado y la achica antes de guardarla
async function shrink(file: File) {
  const img = await createImageBitmap(file);
  const side = Math.min(img.width, img.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  canvas.getContext("2d")!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
  return canvas.toDataURL("image/jpeg", 0.85);
}

export default function Avatar({ src, initials, onChange }: { src: string; initials: string; onChange: (url: string) => void }) {
  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const url = await shrink(file).catch(() => null);
    if (!url) return;
    onChange(url);
    // Con Supabase real la foto va a Storage, no dentro del usuario (pendiente)
    if (MOCK) await createClient().auth.updateUser({ data: { avatar_url: url } });
  }

  return (
    <label className="group relative w-20 h-20 shrink-0 rounded-full cursor-pointer transition-transform hover:scale-110" title="Cambiar foto de perfil">
      <span className="absolute inset-0 rounded-full overflow-hidden border-4 border-white/60 flex items-center justify-center text-xl font-bold" style={{ backgroundColor: "#E8694A" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {src ? <img src={src} alt="Tu foto de perfil" className="w-full h-full object-cover" /> : initials}
        <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-4xl font-light text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100" aria-hidden="true">+</span>
      </span>
      <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-white shadow flex items-center justify-center text-base font-bold" style={{ color: "#2B5E41" }} aria-hidden="true">+</span>
      <input type="file" accept="image/*" onChange={pick} className="sr-only" aria-label="Cambiar foto de perfil" />
    </label>
  );
}
