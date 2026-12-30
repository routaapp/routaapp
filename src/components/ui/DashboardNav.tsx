"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/dashboard",              label: "Dashboard",          icon: "&#128202;" },
  { href: "/dashboard/experiences",  label: "Mis experiencias",   icon: "&#128506;" },
  { href: "/dashboard/departures",   label: "Salidas",            icon: "&#128467;" },
  { href: "/dashboard/bookings",     label: "Reservas",           icon: "&#128197;" },
  { href: "/dashboard/check-in", label: "Validar ticket", icon: "&#127915;" },
  { href: "/dashboard/reviews",      label: "Resenas",            icon: "&#11088;" },
  { href: "/dashboard/earnings",     label: "Ganancias",          icon: "&#128176;" },
  { href: "/dashboard/profile",      label: "Mi perfil",          icon: "&#128100;" },
];

export default function DashboardNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1 flex-1">
      {NAV_ITEMS.map(item => {
        const isActive =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors"
            style={{
              backgroundColor: isActive ? "#2B5E4115" : "transparent",
              color: isActive ? "var(--verde-texto)" : "var(--texto-3)",
            }}
          >
            <span dangerouslySetInnerHTML={{ __html: item.icon }} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
