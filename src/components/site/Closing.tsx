import { whatsappContactUrl } from "@/lib/social";

const PILLARS = [
  ["Asesoría integral", "Te acompañamos desde la primera visita hasta la entrega de las llaves, con información clara en cada paso."],
  ["Tasación precisa", "Estimamos el valor de tu propiedad considerando su ubicación, estado y el mercado local."],
  ["Gestión legal y bancaria", "Orientamos la revisión de antecedentes, los contratos y la tramitación del crédito."],
];

/** "Por qué elegirnos" y captación de propietarios. */
export default function Closing() {
  const contact = whatsappContactUrl("Hola, quiero vender o arrendar mi propiedad y solicitar una tasación.");

  return (
    <>
      <section id="nosotros" className="border-y border-line bg-white py-20 lg:py-28">
        <div className="shell">
          <p className="eyebrow">Por qué elegirnos</p>
          <h2 className="heading mt-3 max-w-xl">Un trabajo cuidado, de principio a fin</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {PILLARS.map(([title, text], i) => (
              <li key={title} className="border-t border-line pt-6">
                <span className="font-serif text-6xl text-bronze">0{i + 1}</span>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="contacto" className="shell py-20">
        <div className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-forest p-8 text-white sm:p-12 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-serif text-4xl sm:text-5xl">¿Quieres vender o arrendar tu propiedad?</h2>
            <p className="mt-3 text-white/80">Conversemos y coordinemos una tasación.</p>
          </div>
          {contact && (
            <a href={contact} target="_blank" rel="noopener noreferrer" className="btn shrink-0 !bg-white !px-8 !py-3.5 !text-forest">
              Solicitar tasación
            </a>
          )}
        </div>
      </section>
    </>
  );
}
