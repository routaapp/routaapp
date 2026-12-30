import Link from "next/link";

// Salida visible hacia el inicio en las pantallas de acceso (en móvil no está el panel con el logo)
export default function BackHome() {
  return (
    <Link href="/" className="absolute top-4 left-4 flex items-center gap-2 text-sm font-semibold px-3 py-2 rounded-full hover:bg-gray-100" style={{ color: "var(--verde-texto)" }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      Menú principal
    </Link>
  );
}
