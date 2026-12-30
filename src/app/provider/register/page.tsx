import Link from "next/link";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import { T } from "@/lib/lang";

const BENEFITS = [
  { icon: "🆓", title: "Lista gratis", description: "Sin costo de alta. Publica tus experiencias sin pagar nada.", en: ["Free listing", "No sign-up cost. Publish your experiences without paying anything."] },
  { icon: "💸", title: "Sin costo hasta tu primera reserva", description: "Empiezas a pagar solo cuando empiezas a ganar.", en: ["No cost until your first booking", "You only start paying when you start earning."] },
  { icon: "💚", title: "Comisión justa del 15%", description: "El 85% de cada reserva va directo a tu cuenta.", en: ["Fair 15% commission", "85% of every booking goes straight to your account."] },
  { icon: "📊", title: "Dashboard completo", description: "Gestiona reservas, ingresos y reseñas desde un solo lugar.", en: ["Complete dashboard", "Manage bookings, income and reviews in one place."] },
  { icon: "🌎", title: "Alcance LATAM", description: "Llega a turistas de toda la región y del mundo hispanohablante.", en: ["Latin America reach", "Reach travelers from the whole region and the Spanish-speaking world."] },
  { icon: "🔒", title: "Pagos seguros", description: "Stripe procesa todos los pagos. Recibes tu dinero en 2-3 días.", en: ["Secure payments", "Stripe processes every payment. You get your money in 2-3 days."] },
];

const STEPS = [
  { step: "1", title: "Crea tu cuenta", description: "Regístrate como proveedor en menos de 2 minutos.", en: ["Create your account", "Sign up as a provider in under 2 minutes."] },
  { step: "2", title: "Publica tu primera experiencia", description: "Describe qué ofreces, sube fotos y define tu precio.", en: ["Publish your first experience", "Describe what you offer, upload photos and set your price."] },
  { step: "3", title: "Recibe reservas", description: "Los turistas encuentran tu experiencia y reservan directamente.", en: ["Get bookings", "Travelers find your experience and book it directly."] },
  { step: "4", title: "Cobra y crece", description: "Recibe pagos automáticos y acumula reseñas positivas.", en: ["Get paid and grow", "Receive automatic payouts and collect good reviews."] },
];

export default function ProviderRegisterPage() {
  return (
    <div style={{ backgroundColor: "var(--fondo)", minHeight: "100vh" }}>
      <Navbar />

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-4 py-14 text-center">
        <span className="inline-block text-sm font-semibold px-4 py-1.5 rounded-full mb-5" style={{ backgroundColor: "#3DAA7A20", color: "var(--verde-texto)" }}>
          <T es="Para guías y agencias" en="For guides and agencies" />
        </span>
        <h1 className="text-4xl md:text-5xl font-bold mb-5" style={{ color: "var(--verde-texto)" }}>
          <T es="Llega a miles de turistas" en="Reach thousands of travelers" /><br /><T es="en toda LATAM" en="across Latin America" />
        </h1>
        <p className="text-gray-500 text-lg max-w-xl mx-auto mb-8">
          <T es="Publica tus experiencias gratis en Routa y conecta con turistas que buscan lo auténtico. Sin comisiones hasta tu primera reserva." en="List your experiences for free on Routa and connect with travelers looking for the real thing. No fees until your first booking." />
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <Link
            href="/signup?guia=1"
            className="px-8 py-4 rounded-xl font-semibold text-white text-base"
            style={{ backgroundColor: "#E8694A" }}
          >
            <T es="Registrarme como proveedor" en="Sign up as a provider" />
          </Link>
          <Link
            href="/contact?soy=proveedor"
            className="px-8 py-4 rounded-xl font-semibold text-gray-700 border border-gray-200 hover:border-green-300 transition-colors text-base bg-white"
          >
            <T es="Hablar con el equipo" en="Talk to the team" />
          </Link>
        </div>
        <p className="mt-4 text-sm text-gray-500">
          <T es="¿Ya tienes cuenta?" en="Already have an account?" /> <Link href="/login?guia=1" className="font-semibold underline" style={{ color: "var(--verde-texto)" }}><T es="Inicia sesión" en="Log in" /></Link>
        </p>
      </section>

      {/* Beneficios */}
      <section className="max-w-6xl mx-auto px-4 pb-14">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-8"><T es="¿Por qué Routa?" en="Why Routa?" /></h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {BENEFITS.map((b) => (
            <div key={b.title} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <div className="text-3xl mb-3">{b.icon}</div>
              <h3 className="font-bold text-gray-900 mb-1"><T es={b.title} en={b.en[0]} /></h3>
              <p className="text-sm text-gray-500 leading-relaxed"><T es={b.description} en={b.en[1]} /></p>
            </div>
          ))}
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="max-w-4xl mx-auto px-4 pb-14">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-10"><T es="Cómo funciona" en="How it works" /></h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((s) => (
            <div key={s.step} className="text-center">
              <div className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold text-white mx-auto mb-4" style={{ backgroundColor: "#2B5E41" }}>
                {s.step}
              </div>
              <h3 className="font-bold text-gray-900 mb-1"><T es={s.title} en={s.en[0]} /></h3>
              <p className="text-sm text-gray-500 leading-relaxed"><T es={s.description} en={s.en[1]} /></p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA final */}
      <section className="max-w-4xl mx-auto px-4 pb-16">
        <div className="rounded-3xl p-10 text-center" style={{ backgroundColor: "#2B5E41" }}>
          <h2 className="text-3xl font-bold text-white mb-3"><T es="¿Listo para empezar?" en="Ready to start?" /></h2>
          <p className="text-green-200 mb-6 max-w-md mx-auto">
            <T es="Crea tu perfil de proveedor hoy. Es gratis y solo toma 2 minutos." en="Create your provider profile today. It is free and takes 2 minutes." />
          </p>
          <Link
            href="/signup?guia=1"
            className="inline-block px-10 py-4 rounded-xl font-semibold text-green-800 bg-white hover:bg-green-50 transition-colors"
          >
            <T es="Crear cuenta de proveedor →" en="Create provider account →" />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
