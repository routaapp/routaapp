"use client";

/** Baja suavemente a las reseñas sin abrirlas */
export default function ReviewsLink({ children }: { children: React.ReactNode }) {
  const go = () => {
    const section = document.getElementById("resenas") as HTMLDetailsElement | null;
    if (!section) return;
    section.open = false;
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  return (
    <button type="button" onClick={go} className="cursor-pointer hover:underline">
      {children}
    </button>
  );
}
