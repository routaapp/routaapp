import Link from "next/link";
import Navbar from "@/components/ui/Navbar";

export const metadata = { title: "Preguntas frecuentes · Routa" };

const Table = ({ rows }: { rows: [string, string, string][] }) => (
  <table className="w-full my-3 text-sm border border-gray-200">
    <thead>
      <tr className="text-left text-gray-900" style={{ backgroundColor: "#3DAA7A1F" }}>
        <th className="p-2">Pago</th><th className="p-2">Día</th><th className="p-2">Cuánto</th>
      </tr>
    </thead>
    <tbody>
      {rows.map(([n, day, amount]) => (
        <tr key={n} className="border-t border-gray-200"><td className="p-2">{n}</td><td className="p-2">{day}</td><td className="p-2 font-semibold">{amount}</td></tr>
      ))}
    </tbody>
  </table>
);

const Example = ({ children }: { children: React.ReactNode }) => (
  <div className="mt-3 p-4 rounded-xl" style={{ backgroundColor: "#3DAA7A14", border: "1px solid #3DAA7A40" }}>
    <p className="font-semibold mb-1" style={{ color: "var(--verde-texto)" }}>Ejemplo</p>
    {children}
  </div>
);

const SECTIONS: { title: string; items: { q: string; a: React.ReactNode }[] }[] = [
  {
    title: "Cómo reservar",
    items: [
      { q: "¿Necesito una cuenta para reservar?", a: <p>Sí. Primero creas tu cuenta y después reservas. Ahí verás tus reservas, tu ticket y nuestros avisos.</p> },
      { q: "¿Cómo reservo?", a: (
        <ol className="list-decimal pl-5 space-y-1">
          <li>Elige la excursión, la fecha y cuántas personas van.</li>
          <li>Toca «Reserva».</li>
          <li>Paga completo o en partes.</li>
          <li>Elige desde dónde sales y escribe si tienes alguna alergia.</li>
        </ol>
      ) },
      { q: "¿Puedo cambiar el punto de salida?", a: <p>Sí, cuando quieras, desde «Mis reservas».</p> },
    ],
  },
  {
    title: "Pago parcial (pagar en partes)",
    items: [
      { q: "¿Qué es el pago parcial?", a: <p>Es pagar el viaje en 2 o 3 partes en vez de todo de una vez. La primera la pagas al reservar. Las otras, en las quincenas siguientes (los días 15 y 30; en febrero, el último día).</p> },
      { q: "¿En cuántos pagos puedo pagar?", a: (
        <>
          <p>Depende de cuánto falte para el viaje. El último pago siempre cae por lo menos 7 días antes de salir.</p>
          <Example>
            <p>Hoy es 30 de diciembre, el viaje es en marzo y cuesta $100:</p>
            <Table rows={[["1", "Hoy, 30 de diciembre", "$33.33"], ["2", "15 de enero", "$33.33"], ["3", "30 de enero", "$33.34"]]} />
          </Example>
          <Example>
            <p>Hoy es 30 de diciembre, el viaje es el 30 de enero y cuesta $100:</p>
            <Table rows={[["1", "Hoy, 30 de diciembre", "$50"], ["2", "15 de enero", "$50"]]} />
          </Example>
        </>
      ) },
      { q: "¿Por qué no me sale la opción de pagar en partes?", a: <p>Porque el viaje está muy cerca. Si faltan 14 días o menos, o no cabe un segundo pago, se paga completo.</p> },
      { q: "¿Los pagos se cobran solos?", a: <p>Sí. Antes de pagar marcas la casilla donde nos autorizas, y cada cuota se cobra en su fecha. Si prefieres, puedes pagarla antes.</p> },
      { q: "¿Cuándo me dan mi ticket?", a: <p>Cuando termines de pagar. Si pagas completo, lo tienes de una vez. Si pagas en partes, sale después del último pago. Sin ticket no puedes subir al viaje.</p> },
    ],
  },
  {
    title: "Si un cobro falla",
    items: [
      { q: "No tenía dinero el día del cobro. ¿Qué pasa?", a: (
        <>
          <p>No pierdes tu cupo de una vez: tienes hasta 3 días para pagar.</p>
          <Example>
            <p>Tu segundo pago toca el 15 de enero y falla:</p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li><strong>15 de enero:</strong> te avisamos en Routa y por correo.</li>
              <li><strong>16 y 17 de enero:</strong> intentamos el cobro otra vez. Tu cupo sigue apartado.</li>
              <li><strong>18 de enero:</strong> si no se pudo pagar, se cancela la reserva.</li>
            </ul>
          </Example>
        </>
      ) },
      { q: "Si se cancela por falta de pago, ¿me devuelven el dinero?", a: (
        <>
          <p>El primer pago no se devuelve, porque con él se apartó tu lugar. Lo demás que hayas pagado, sí.</p>
          <Example>
            <p>Viaje de $100 en 3 pagos. Pagaste el primero ($33.33) y el segundo ($33.33), pero no el tercero:</p>
            <p className="mt-2">Te devolvemos <strong>$33.33</strong> (el segundo). El primero se queda.</p>
          </Example>
        </>
      ) },
    ],
  },
  {
    title: "Tarjetas y moneda",
    items: [
      { q: "¿Routa guarda mi tarjeta?", a: <p>No. Routa no guarda los datos de tu tarjeta. Los maneja la empresa que procesa el pago, que es la que hace el cobro de cada cuota.</p> },
      { q: "¿En qué moneda pago?", a: (
        <>
          <p>Los precios salen en dólares (USD). Si tu tarjeta es de otra moneda, se hace la conversión y antes de pagar verás la tasa.</p>
          <Example>
            <p>El viaje cuesta $100 y, para este ejemplo, la tasa es de RD$60 por dólar: pagarías RD$6,000. La tasa real es la que veas al momento de pagar.</p>
          </Example>
        </>
      ) },
    ],
  },
];

export default function FaqPage() {
  return (
    <div style={{ backgroundColor: "var(--fondo)", minHeight: "100vh" }}>
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-2" style={{ color: "var(--verde-texto)" }}>Preguntas frecuentes</h1>
        <p className="text-gray-500 mb-8">Cómo reservar y pagar en Routa, explicado con ejemplos.</p>

        {SECTIONS.map((section) => (
          <section key={section.title} className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">{section.title}</h2>
            <div className="space-y-2">
              {section.items.map(({ q, a }) => (
                <details key={q} className="group bg-white rounded-2xl border border-gray-100 shadow-sm">
                  <summary className="flex items-center justify-between gap-3 p-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden text-sm font-semibold text-gray-900">
                    {q}
                    <span aria-hidden="true" className="w-7 h-7 rounded-full flex items-center justify-center text-white flex-shrink-0 transition-transform group-open:rotate-180" style={{ backgroundColor: "#3DAA7A" }}>&#9662;</span>
                  </summary>
                  <div className="px-4 pb-4 text-sm text-gray-700 leading-relaxed">{a}</div>
                </details>
              ))}
            </div>
          </section>
        ))}

        <p className="text-sm text-gray-500 text-center">
          ¿Te quedó alguna duda? <Link href="/contact" className="font-semibold" style={{ color: "#3DAA7A" }}>Escríbenos</Link>
        </p>
      </main>
    </div>
  );
}
