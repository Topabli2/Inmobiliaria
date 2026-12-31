import Link from "next/link";
import Logo from "@/components/site/Logo";
import { CONTACT_EMAIL, FACEBOOK_URL, INSTAGRAM_URL, PHONE, whatsappContactUrl } from "@/lib/social";
import { PROPERTY_TYPES } from "@/lib/types";

export default function Footer() {
  const social = [
    ["WhatsApp", whatsappContactUrl()],
    ["Instagram", INSTAGRAM_URL],
    ["Facebook", FACEBOOK_URL],
  ].filter(([, url]) => url);
  const subscribe = whatsappContactUrl("Hola, quiero recibir avisos de nuevas propiedades.");
  const link = "text-white/70 transition hover:text-white";

  return (
    <footer className="bg-night pt-16 pb-28 text-sm text-white lg:pb-10">
      <div className="shell grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo />
          {PHONE && <p className="text-white/70">+{PHONE}</p>}
          {CONTACT_EMAIL && <a href={`mailto:${CONTACT_EMAIL}`} className={link}>{CONTACT_EMAIL}</a>}
        </div>
        <nav className="flex flex-col gap-2">
          <p className="eyebrow mb-2">Propiedades</p>
          {Object.entries(PROPERTY_TYPES).map(([key, text]) => (
            <Link key={key} href={`/?tipo=${key}#propiedades`} className={link}>{text}</Link>
          ))}
        </nav>
        <div className="flex flex-col gap-2">
          <p className="eyebrow mb-2">Redes sociales</p>
          {social.map(([name, url]) => (
            <a key={name} href={url} target="_blank" rel="noopener noreferrer" className={link}>{name}</a>
          ))}
        </div>
        {subscribe && (
          <div>
            <p className="eyebrow mb-4">Novedades</p>
            <p className="mb-4 text-white/70">Recibe aviso de las nuevas propiedades por WhatsApp.</p>
            <a href={subscribe} target="_blank" rel="noopener noreferrer" className="inline-flex rounded-full border border-white/30 px-5 py-2.5 transition hover:bg-white hover:text-night">
              Suscribirme
            </a>
          </div>
        )}
      </div>
    </footer>
  );
}
