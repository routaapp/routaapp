"use client";

import { useState } from "react";

// Banderas dibujadas: Windows no muestra los emojis de bandera
const h = (y: number, height: number, fill: string) => <rect y={y} width="30" height={height} fill={fill} />;
const v = (x: number, fill: string) => <rect x={x} width="10" height="20" fill={fill} />;

const FLAGS: Record<string, React.ReactNode> = {
  "República Dominicana": (<>
    {h(0, 20, "#002D62")}<path d="M15 0h15v10H15zM0 10h15v10H0z" fill="#CE1126" /><path d="M13 0h4v20h-4zM0 8h30v4H0z" fill="#fff" />
  </>),
  "Colombia": <>{h(0, 10, "#FCD116")}{h(10, 5, "#003893")}{h(15, 5, "#CE1126")}</>,
  "México": <>{v(0, "#006847")}{v(10, "#fff")}{v(20, "#CE1126")}<circle cx="15" cy="10" r="2.5" fill="#8C6239" /></>,
  "Perú": <>{v(0, "#D91023")}{v(10, "#fff")}{v(20, "#D91023")}</>,
  "Argentina": <>{h(0, 20, "#74ACDF")}{h(6.67, 6.66, "#fff")}<circle cx="15" cy="10" r="2.5" fill="#F6B40E" /></>,
  "Costa Rica": <>{h(0, 20, "#002B7F")}{h(3.33, 13.34, "#fff")}{h(6.67, 6.66, "#CE1126")}</>,
};

function Flag({ country }: { country: string }) {
  if (!FLAGS[country]) return <span aria-hidden="true">🌎</span>;
  return (
    <svg viewBox="0 0 30 20" className="w-5 h-3.5 flex-shrink-0 rounded-[2px]" aria-hidden="true">{FLAGS[country]}</svg>
  );
}

interface GreenSelectProps {
  label: string;
  value: string;
  /** Texto cuando no hay nada elegido */
  placeholder: string;
  options: string[];
  onChange: (value: string) => void;
  disabled?: boolean;
  flags?: boolean;
}

export default function GreenSelect({ label, value, placeholder, options, onChange, disabled, flags }: GreenSelectProps) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="relative min-w-0"
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        disabled={disabled}
        onClick={(e) => { e.currentTarget.focus(); setOpen(!open); }}
        className="w-full flex items-center gap-2 rounded-lg border px-2.5 py-2 text-sm text-gray-700 cursor-pointer transition-colors hover:bg-[#3DAA7A26] disabled:opacity-50 disabled:cursor-default disabled:hover:bg-transparent"
        style={{ borderColor: value ? "#3DAA7A" : "var(--borde)" }}
      >
        {flags && <Flag country={value} />}
        <span className="flex-1 text-left truncate">{value || placeholder}</span>
        <span aria-hidden="true" style={{ color: "#3DAA7A" }}>▾</span>
      </button>
      {open && (
        <ul className="absolute left-0 right-0 top-full mt-1 z-30 max-h-56 overflow-y-auto bg-white border border-gray-200 rounded-xl shadow-lg py-1">
          {["", ...options].map((option) => (
            <li key={option}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => { onChange(option); setOpen(false); }}
                className="w-full flex items-center gap-2 px-3 py-2 text-left text-sm text-gray-700 cursor-pointer hover:bg-[#3DAA7A26]"
                style={option === value ? { color: "var(--verde-texto)", fontWeight: 600, backgroundColor: "#3DAA7A4D" } : undefined}
              >
                {flags && <Flag country={option} />}
                {option || placeholder}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
