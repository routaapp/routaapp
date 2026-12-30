// Base de las pantallas en borrador (datos de ejemplo). No existen en producción.
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/ui/Navbar";
import { MOCK } from "@/lib/mock/flag";

export default function Draft({ title, subtitle, back, children }: { title: string; subtitle?: string; back?: string; children: React.ReactNode }) {
  if (!MOCK) notFound();
  return (
    <div style={{ backgroundColor: "var(--fondo)", minHeight: "100vh" }}>
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-10 space-y-4">
        <div>
          {back && (
            <Link href={back} aria-label="Volver" title="Volver" className="mb-3 flex w-10 h-10 items-center justify-center rounded-full bg-white border border-gray-200 shadow-sm transition-transform hover:-translate-x-1" style={{ color: "var(--verde-texto)" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </Link>
          )}
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
        </div>
        {children}
      </main>
    </div>
  );
}

export function Panel({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
      {title && <h2 className="font-semibold text-gray-900 mb-3">{title}</h2>}
      {children}
    </section>
  );
}

export function Data({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="space-y-2 text-sm">
      {items.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4">
          <dt className="text-gray-500">{k}</dt>
          <dd className="text-gray-900 font-medium text-right">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Button({ children, href, secondary }: { children: React.ReactNode; href?: string; secondary?: boolean }) {
  const cls = `inline-block px-5 py-2.5 rounded-xl text-sm font-semibold ${secondary ? "border border-gray-200 text-gray-700 bg-white" : "text-white"}`;
  const style = secondary ? undefined : { backgroundColor: "#E8694A" };
  return href
    ? <Link href={href} className={cls} style={style}>{children}</Link>
    : <button type="button" className={cls} style={style}>{children}</button>;
}
