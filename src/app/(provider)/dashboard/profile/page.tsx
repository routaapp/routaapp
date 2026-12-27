"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

const INPUT = "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white";

export default function DashboardProfilePage() {
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [providerId, setProviderId] = useState<string | null>(null);

  // Campos del formulario
  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [location, setLocation] = useState("");
  const [avgRating, setAvgRating] = useState<number | null>(null);
  const [totalReviews, setTotalReviews] = useState(0);
  const [isVerified, setIsVerified] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      setEmail(user.email ?? "");

      const { data: provider } = await (supabase as any)
        .from("providers")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (provider) {
        setProviderId(provider.id);
        setBusinessName(provider.business_name ?? "");
        setDescription(provider.description ?? "");
        setPhone(provider.phone ?? "");
        setWhatsapp(provider.whatsapp ?? "");
        setLocation(`${provider.city ?? ""}${provider.city && provider.country ? ", " : ""}${provider.country ?? ""}`);
        setAvgRating(provider.avg_rating);
        setTotalReviews(provider.total_reviews ?? 0);
        setIsVerified(provider.is_verified ?? false);
      }
      setLoading(false);
    });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!providerId) return;
    setSaving(true);
    setError(null);

    const supabase = createClient();
    const [city, country] = location.split(",").map(s => s.trim());

    const { error: updateError } = await (supabase as any)
      .from("providers")
      .update({
        business_name: businessName.trim(),
        description: description.trim(),
        phone: phone.trim(),
        whatsapp: whatsapp.trim() || null,
        city: city || "",
        country: country || city || "",
      })
      .eq("id", providerId);

    setSaving(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  if (loading) return null;

  const initials = businessName
    .split(" ")
    .map(w => w[0]?.toUpperCase() ?? "")
    .slice(0, 2)
    .join("");

  return (
    <>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Mi perfil</h1>
        <p className="text-gray-400 text-sm mt-0.5">Información de tu cuenta de proveedor</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">

        {/* Avatar / identidad */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm text-center h-fit">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold text-white mx-auto mb-4"
            style={{ backgroundColor: "#2B5E41" }}
          >
            {initials || "🧭"}
          </div>
          <h2 className="font-bold text-gray-900">{businessName || "Tu negocio"}</h2>
          <p className="text-sm text-gray-400 mt-0.5">
            {isVerified ? "Proveedor verificado ✓" : "Proveedor"}
          </p>
          <div className="mt-4 pt-4 border-t border-gray-100 space-y-2 text-sm text-gray-600">
            <div className="flex justify-between">
              <span className="text-gray-400">Rating</span>
              <span className="font-medium">{avgRating ? `⭐ ${avgRating}` : "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Reseñas</span>
              <span className="font-medium">{totalReviews}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Email</span>
              <span className="font-medium text-xs truncate max-w-28" title={email}>{email}</span>
            </div>
          </div>
        </div>

        {/* Formulario */}
        <div className="md:col-span-2">
          <form onSubmit={handleSave} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-5">
            <h2 className="font-semibold text-gray-900 mb-1">Información del negocio</h2>

            {error && (
              <div className="px-4 py-3 rounded-xl text-sm text-red-700 bg-red-50 border border-red-200">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-semibold text-gray-600 mb-1">Nombre del negocio</label>
                <input
                  type="text"
                  value={businessName}
                  onChange={e => setBusinessName(e.target.value)}
                  required
                  placeholder="Tours Caribe Pro"
                  className={INPUT}
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-semibold text-gray-600 mb-1">Ubicación principal</label>
                <input
                  type="text"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="Samaná, República Dominicana"
                  className={INPUT}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Teléfono</label>
                <input
                  type="text"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="+1 809 555 0000"
                  className={INPUT}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">WhatsApp</label>
                <input
                  type="text"
                  value={whatsapp}
                  onChange={e => setWhatsapp(e.target.value)}
                  placeholder="+1 809 555 0000"
                  className={INPUT}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Descripción del negocio</label>
              <textarea
                rows={4}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Describe tu agencia, experiencia y especialidades..."
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 bg-white resize-none"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              {saved && (
                <span className="text-sm font-medium" style={{ color: "#3DAA7A" }}>✓ Cambios guardados</span>
              )}
              <button
                type="submit"
                disabled={saving}
                className="ml-auto px-6 py-2.5 rounded-xl text-white text-sm font-semibold disabled:opacity-60"
                style={{ backgroundColor: "#3DAA7A" }}
              >
                {saving ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
