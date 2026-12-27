"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/ui/Navbar";
import { createClient } from "@/lib/supabase/client";

type WishlistExp = {
  id: string;
  experience_id: string;
  experiences: {
    id: string;
    title: string;
    location: string;
    base_price: number;
    duration_hours: number;
    category: string;
  } | null;
};

export default function WishlistPage() {
  const router = useRouter();
  const [items, setItems] = useState<WishlistExp[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) { router.replace("/login"); return; }
      const { data } = await supabase
        .from("user_wishlists")
        .select("id, experience_id, experiences(id, title, location, base_price, duration_hours, category)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      setItems((data as unknown as WishlistExp[]) ?? []);
      setLoading(false);
    });
  }, [router]);

  async function handleRemove(wishlistId: string) {
    const supabase = createClient();
    await supabase.from("user_wishlists").delete().eq("id", wishlistId);
    setItems(prev => prev.filter(i => i.id !== wishlistId));
  }

  if (loading) return null;

  return (
    <div style={{ backgroundColor: "var(--fondo)", minHeight: "100vh" }}>
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/profile" className="text-gray-400 hover:text-gray-600 text-sm">Mi perfil</Link>
          <span className="text-gray-300">/</span>
          <h1 className="text-2xl font-bold text-gray-900">Tours guardados</h1>
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
            <p className="text-4xl mb-4">🤍</p>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Sin tours guardados</h2>
            <p className="text-gray-400 text-sm mb-6">Guarda las experiencias que te interesen para encontrarlas rapidamente.</p>
            <Link href="/experiences" className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold" style={{ backgroundColor: "#3DAA7A" }}>
              Explorar experiencias
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {items.map(item => {
              const exp = item.experiences;
              if (!exp) return null;
              return (
                <div key={item.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="h-32 flex items-center justify-center text-5xl" style={{ backgroundColor: "var(--menta-bg)" }}>
                    🌿
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 text-sm leading-tight">{exp.title}</h3>
                    <p className="text-xs text-gray-400 mt-0.5">{exp.location}</p>
                    <div className="flex items-center justify-between mt-3">
                      <span className="font-bold text-gray-900">${exp.base_price} <span className="text-xs font-normal text-gray-400">/ persona</span></span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleRemove(item.id)}
                          className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-500 hover:bg-gray-50"
                        >
                          Quitar
                        </button>
                        <Link
                          href={`/experiences/${exp.id}`}
                          className="px-3 py-1.5 rounded-lg text-xs text-white font-semibold"
                          style={{ backgroundColor: "#3DAA7A" }}
                        >
                          Ver tour
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
