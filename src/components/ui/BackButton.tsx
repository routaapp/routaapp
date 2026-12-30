"use client";

import { useRouter } from "next/navigation";

// Vuelve a donde estaba el turista; si entró directo por el enlace, a las experiencias
export default function BackButton({ fallback = "/experiences" }: { fallback?: string }) {
  const router = useRouter();
  return (
    <button type="button" aria-label="Volver" title="Volver" onClick={() => (window.history.length > 1 ? router.back() : router.push(fallback))} className="flex w-10 h-10 items-center justify-center rounded-full bg-white shadow-md transition-transform hover:-translate-x-1 cursor-pointer" style={{ color: "var(--verde-texto)" }}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
  );
}
