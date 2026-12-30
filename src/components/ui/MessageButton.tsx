"use client";

import { useState } from "react";

// Mensajería propia todavía sin construir: por ahora solo avisa
export default function MessageButton() {
  const [soon, setSoon] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setSoon(true)} className="rounded-full border-2 px-7 py-2.5 text-sm font-semibold transition-transform hover:scale-105 cursor-pointer" style={{ borderColor: "#3DAA7A", color: "#3DAA7A" }}>
        ✉️ Escribir
      </button>
      {soon && <p role="status" className="w-full text-xs text-gray-500">Muy pronto podrás escribirles desde Routa 💚</p>}
    </>
  );
}
