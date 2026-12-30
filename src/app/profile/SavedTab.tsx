import Link from "next/link";
import HeartButton from "@/components/ui/HeartButton";

export type Saved = {
  id: string;
  /** Sin corazón: desaparece al cambiar de pestaña */
  off?: boolean;
  experiences: { id: string; title: string; location: string; base_price: number; images?: string[] | null } | null;
};

export default function SavedTab({ items, onToggle }: { items: Saved[]; onToggle: (experienceId: string) => void }) {
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {items.map(({ id, off, experiences: exp }, i) => exp && (
        <div key={id} className="card-fade" style={{ animationDelay: `${i * 90}ms` }}>
          <div className="group relative h-64 rounded-3xl overflow-hidden shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl" style={{ backgroundColor: "#2B5E41" }}>
            {exp.images?.[0] && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={exp.images[0]} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
            )}
            <Link href={`/experiences/${exp.id}`} className="absolute inset-0 flex flex-col justify-end p-4 text-white bg-gradient-to-t from-black/80 via-black/20 to-transparent">
              <h3 className="font-bold leading-snug">{exp.title}</h3>
              <p className="text-sm opacity-90">📍 {exp.location}</p>
              <p className="mt-1 font-bold">${exp.base_price} <span className="text-xs font-normal opacity-80">/ persona</span></p>
            </Link>
            <HeartButton saved={!off} onClick={() => onToggle(exp.id)} />
          </div>
        </div>
      ))}
    </div>
  );
}
