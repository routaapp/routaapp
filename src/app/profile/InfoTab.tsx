"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import PasswordForm from "./PasswordForm";

export type Profile = { name: string; email: string; phone: string; country: string; bio: string };

export default function InfoTab({ profile, onChange }: { profile: Profile; onChange: (p: Profile) => void }) {
  const router = useRouter();
  const { name, email, phone, country, bio } = profile;
  const set = (k: keyof Profile) => (v: string) => onChange({ ...profile, [k]: v });
  const setName = set("name"), setEmail = set("email"), setPhone = set("phone"), setCountry = set("country"), setBio = set("bio");
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  const [open, setOpen] = useState<"password" | "notif" | "off" | null>(null);
  const [deactivateConfirm, setDeactivateConfirm] = useState("");

  const [notifWhatsapp, setNotifWhatsapp] = useState(true);
  const [notifPromos, setNotifPromos] = useState(false);
  const [notifSaved, setNotifSaved] = useState(false);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({
      email,
      data: { full_name: name, phone, country, bio },
    });
    if (!error) {
      setSaved(true);
      setEditing(false);
      setTimeout(() => setSaved(false), 3000);
    }
  }

  async function handleSaveNotifications() {
    await new Promise(r => setTimeout(r, 600));
    setNotifSaved(true);
    setTimeout(() => { setNotifSaved(false); setOpen(null); }, 2000);
  }

  async function handleDeactivate() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
  }

  const INPUT = "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white";

  const datos = [
    ["👤", "Nombre completo", name],
    ["✉️", "Email", email],
    ["💬", "WhatsApp", phone],
    ["🌎", "País de origen", country],
    ["🌿", "Lo que te gusta", bio],
  ];

  return (
    <div className="space-y-4">
      {!editing ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Información personal</h2>
            <button type="button" onClick={() => setEditing(true)} className="px-4 py-2 rounded-full text-white text-sm font-semibold transition-transform hover:scale-105" style={{ backgroundColor: "#E8694A" }}>
              ✏️ Editar
            </button>
          </div>
          {saved && <p className="mb-3 text-sm font-medium" style={{ color: "#3DAA7A" }}>¡Listo! Cambios guardados ✅</p>}
          <div className="grid sm:grid-cols-2 gap-3">
            {datos.map(([icon, label, value]) => (
              <div key={label} className="flex items-center gap-3 rounded-2xl p-4" style={{ backgroundColor: "var(--menta-bg)" }}>
                <span className="text-2xl" aria-hidden="true">{icon}</span>
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className="font-semibold text-gray-900 break-words">{value || "Sin completar"}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
            <form onSubmit={handleSaveProfile} key="edit" className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-gray-900">Información personal</h2>
                <button type="button" onClick={() => setEditing(false)} className="text-sm text-gray-500">Cancelar</button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Nombre completo</label>
                  <input type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="Tu nombre" className={INPUT} />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Email</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="tu@email.com" className={INPUT} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">WhatsApp</label>
                  <input type="text" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+1 809 000 0000" className={INPUT} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">País de origen</label>
                  <select value={country} onChange={e => setCountry(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white">
                    <option>República Dominicana</option>
                    <option>Colombia</option>
                    <option>México</option>
                    <option>Argentina</option>
                    <option>Venezuela</option>
                    <option>España</option>
                    <option>Estados Unidos</option>
                    <option>Otro</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-gray-600 mb-1">¿Qué tipo de experiencias te gustan? <span className="text-gray-400 font-normal">(opcional)</span></label>
                  <textarea value={bio} onChange={e => setBio(e.target.value)} rows={2} placeholder="Ej: Me encanta la naturaleza, el senderismo y probar comida local..." className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white resize-none" />
                </div>
              </div>
              <div className="flex items-center justify-between pt-1">
                <button type="submit" className="ml-auto px-6 py-2.5 rounded-xl text-white text-sm font-semibold" style={{ backgroundColor: "#3DAA7A" }}>
                  Guardar cambios
                </button>
              </div>
            </form>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-3">
        <h2 className="font-semibold text-gray-900">Cuenta</h2>

        {(
          [
            ["password", "🔒", "Cambiar contraseña", "Mantén tu cuenta segura", "#3DAA7A"],
            ["notif", "🔔", "Notificaciones", "Elige qué te avisamos", "#F59E0B"],
            ["off", "😴", "Desactivar cuenta", "Tu perfil quedará oculto", "#E8694A"],
          ] as const
        ).map(([id, icon, title, hint, color]) => {
          const on = open === id;
          return (
            <div key={id} className="rounded-2xl border-2 transition-colors" style={{ borderColor: on ? color : "transparent", backgroundColor: `${color}14` }}>
              <button type="button" aria-expanded={on} onClick={() => { setOpen(on ? null : id); setDeactivateConfirm(""); }} className="group w-full flex items-center gap-3 p-4 text-left cursor-pointer">
                <span aria-hidden="true" className="flex w-11 h-11 shrink-0 items-center justify-center rounded-full bg-white text-2xl shadow-sm transition-transform group-hover:scale-110 group-hover:-rotate-6">{icon}</span>
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold text-gray-900">{title}</span>
                  <span className="block text-xs text-gray-500">{hint}</span>
                </span>
                <span aria-hidden="true" className={`text-xl transition-transform ${on ? "rotate-90" : ""}`} style={{ color }}>›</span>
              </button>

              {on && (
                <div className="card-fade mx-2 mb-2 rounded-xl bg-white p-4">
                  {id === "password" && <PasswordForm email={email} onClose={() => setOpen(null)} />}

                  {id === "notif" && (
                    <div className="space-y-3">
                      {[
                        { label: "Recordatorios por WhatsApp", value: notifWhatsapp, set: setNotifWhatsapp },
                        { label: "Ofertas y novedades", value: notifPromos, set: setNotifPromos },
                      ].map(({ label, value, set }) => (
                        <button key={label} type="button" role="switch" aria-checked={value} onClick={() => set(!value)} className="w-full flex items-center justify-between gap-3 py-1 text-left cursor-pointer">
                          <span className="text-sm text-gray-700">{label}</span>
                          <span className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors" style={{ backgroundColor: value ? "#3DAA7A" : "#D1D5DB" }}>
                            <span className="inline-block h-5 w-5 rounded-full bg-white shadow transition-transform" style={{ transform: value ? "translateX(22px)" : "translateX(2px)" }} />
                          </span>
                        </button>
                      ))}
                      <button type="button" onClick={handleSaveNotifications} className="w-full py-3 rounded-xl text-white text-sm font-semibold" style={{ backgroundColor: "#3DAA7A" }}>
                        {notifSaved ? "✓ Guardado" : "Guardar"}
                      </button>
                    </div>
                  )}

                  {id === "off" && (
                    <div className="space-y-3">
                      <p className="text-sm text-gray-700">Al desactivar tu cuenta, tu perfil quedará oculto. Puedes reactivarla contactándonos.</p>
                      <label htmlFor="desactivar" className="block text-xs text-gray-500">Para confirmar, escribe <strong>DESACTIVAR</strong>:</label>
                      <input id="desactivar" type="text" value={deactivateConfirm} onChange={e => setDeactivateConfirm(e.target.value)} placeholder="Escribe DESACTIVAR" className={INPUT} />
                      <button type="button" disabled={deactivateConfirm !== "DESACTIVAR"} onClick={handleDeactivate} className="w-full py-3 rounded-xl text-white text-sm font-semibold disabled:opacity-40" style={{ backgroundColor: "#E8694A" }}>
                        Desactivar cuenta
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
