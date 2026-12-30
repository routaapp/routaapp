import Link from "next/link";
import { notFound } from "next/navigation";
import { MOCK } from "@/lib/mock/flag";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!MOCK) notFound();
  const links = [["Verificaciones", "verifications"], ["Proveedores", "providers"], ["Reservas", "bookings"], ["Pagos", "payouts"]];
  return (
    <div style={{ backgroundColor: "var(--fondo)", minHeight: "100vh" }}>
      <nav className="bg-white border-b border-gray-100 px-4 py-3 flex gap-5 text-sm flex-wrap">
        <strong style={{ color: "var(--verde-texto)" }}>Routa · Admin</strong>
        {links.map(([label, path]) => <Link key={path} href={`/admin/${path}`} className="text-gray-600">{label}</Link>)}
      </nav>
      <main className="max-w-3xl mx-auto px-4 py-8 space-y-4">{children}</main>
    </div>
  );
}
