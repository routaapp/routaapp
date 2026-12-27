import Navbar from "@/components/ui/Navbar";
import HomeSearch from "@/components/ui/HomeSearch";
import Footer from "@/components/ui/Footer";
import { T } from "@/lib/lang";

export default function HomePage() {
  return (
    <div style={{ backgroundColor: "var(--fondo)", minHeight: "100vh" }}>
      <Navbar />

      {/* HERO */}
      <section className="relative py-20 px-4 text-center">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full opacity-10" style={{ backgroundColor: "#3DAA7A" }} />
          <div className="absolute top-72 left-8 w-48 h-48 rounded-full opacity-10" style={{ backgroundColor: "#E8694A" }} />
        </div>
        <div className="relative max-w-6xl mx-auto">
          <span className="inline-block text-sm font-semibold px-4 py-1.5 rounded-full mb-6" style={{ backgroundColor: "#3DAA7A20", color: "var(--verde-texto)" }}>
            🌎 <T es="El marketplace de turismo para LATAM" en="The travel marketplace for LATAM" />
          </span>
          <h1 className="text-5xl md:text-6xl font-bold mb-5 leading-tight" style={{ color: "var(--verde-texto)" }}>
            <T es="Descubre LATAM" en="Discover LATAM" /><br />
            <span style={{ color: "#E8694A" }}><T es="diferente" en="differently" /></span>
          </h1>
          <p className="text-lg text-gray-500 mb-10 max-w-xl mx-auto">
            <T es="Reserva experiencias únicas con guías locales verificados en toda Latinoamérica." en="Book unique experiences with verified local guides across Latin America." />
          </p>
          <HomeSearch />
        </div>
      </section>

      {/* FOOTER */}
      <Footer />
    </div>
  );
}
