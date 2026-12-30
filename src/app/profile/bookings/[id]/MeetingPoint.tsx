"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Panel } from "@/components/ui/Draft";
import { savePoint } from "@/lib/mock/point";

export default function MeetingPoint({ expId, agency, points, place, notes, editable }: { expId: string; agency: string; points: string[][]; place: string; notes: string; editable: boolean }) {
  const router = useRouter();
  const [point, setPoint] = useState(place);
  const [text, setText] = useState(notes);
  const [saved, setSaved] = useState(false);

  return (
    <Panel title="Punto de encuentro">
      {editable && points.length > 1 ? (
        <div className="space-y-2">
          {points.map(([time, p]) => (
            <label key={p} className="flex items-center gap-3 p-3 rounded-xl border cursor-pointer text-sm" style={{ borderColor: point === p ? "#3DAA7A" : "var(--borde)", backgroundColor: point === p ? "#3DAA7A14" : undefined }}>
              <input type="radio" name="punto" checked={point === p} onChange={() => { setPoint(p); setSaved(false); }} style={{ accentColor: "#3DAA7A" }} />
              <span className="font-semibold" style={{ color: "var(--verde-texto)" }}>{time}</span>
              <span className="text-gray-700">{p}</span>
            </label>
          ))}
        </div>
      ) : (
        <p className="font-semibold text-gray-900">📍 {place}</p>
      )}
      <p className="mt-2 text-sm text-gray-600">Llega 15 minutos antes. El guía de {agency} también estará ahí 15 minutos antes.</p>
      {editable && (
        <>
          <label htmlFor="notas" className="mt-3 block text-xs font-semibold text-gray-600 mb-1">Alergias o peticiones (opcional)</label>
          <textarea id="notas" rows={2} maxLength={500} value={text} onChange={(e) => { setText(e.target.value); setSaved(false); }} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-[#3DAA7A] resize-none" />
          <button type="button" onClick={() => { savePoint(expId, point, text); setSaved(true); router.refresh(); }} className="mt-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white" style={{ backgroundColor: "#3DAA7A" }}>
            {saved ? "✓ Guardado" : "Guardar"}
          </button>
        </>
      )}
    </Panel>
  );
}
