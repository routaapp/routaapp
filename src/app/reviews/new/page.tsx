import Draft, { Panel, Button } from "@/components/ui/Draft";

export default function NewReview() {
  return (
    <Draft title="¿Cómo te fue?" subtitle="Excursión a Los Haitises · Samaná Tours">
      <Panel title="Tu calificación">
        <p className="text-3xl tracking-widest">☆☆☆☆☆</p>
      </Panel>
      <Panel title="Cuéntalo">
        <textarea rows={4} placeholder="¿Qué fue lo mejor? ¿Qué mejorarías?" className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none" />
      </Panel>
      <Button>Publicar reseña</Button>
    </Draft>
  );
}
