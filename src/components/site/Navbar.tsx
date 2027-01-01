"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Logo from "@/components/site/Logo";
import type { SiteContent } from "@/lib/content/schema";
import { whatsappContactUrl } from "@/lib/social";
import { CURRENCIES, OPERATIONS, PROPERTY_TYPES } from "@/lib/types";

/** Filtra el catálogo por la moneda en que está publicado cada precio (no convierte). */
function CurrencySwitch() {
  const params = useSearchParams();
  const active = usePathname() === "/" ? params.get("moneda") : null;

  function href(currency: string) {
    const next = new URLSearchParams(params.toString());
    // Mínimo y máximo dependen de la moneda, así que se limpian al cambiarla.
    next.delete("min");
    next.delete("max");
    if (active === currency) next.delete("moneda");
    else next.set("moneda", currency);
    return `/?${next}#propiedades`;
  }

  return (
    <div role="group" aria-label="Mostrar precios publicados en" className="flex rounded-full border border-current/30 p-0.5 text-xs font-semibold">
      {Object.keys(CURRENCIES).map((currency) => (
        <Link
          key={currency}
          href={href(currency)}
          aria-current={active === currency || undefined}
          className="rounded-full px-2.5 py-1 transition aria-[current]:bg-bronze aria-[current]:text-white"
        >
          {currency}
        </Link>
      ))}
    </div>
  );
}

export default function Navbar({ brand, menu, contact }: Pick<SiteContent, "brand" | "menu" | "contact">) {
  const { whatsapp: PHONE, email: CONTACT_EMAIL, instagram: INSTAGRAM_URL, facebook: FACEBOOK_URL } = contact;
  const path = usePathname();
  const isHome = path === "/" || path === "/admin/vista-previa";
  const [scrolled, setScrolled] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const close = () => drawer.current?.close();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const transparent = isHome && !scrolled;
  const chip = "rounded-full border border-line bg-white px-4 py-2 text-sm transition hover:border-forest hover:text-forest";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 border-b transition duration-500 ease-lux ${
        transparent ? "border-transparent text-white" : "border-line bg-paper/80 text-ink backdrop-blur-md"
      }`}
    >
      <div className="shell flex h-18 items-center justify-between gap-3">
        <Link href="/" aria-label="Inicio" className="min-w-0">
          <Logo {...brand} />
        </Link>

        <nav className="hidden gap-8 text-sm font-medium lg:flex">
          {menu.map(({ label, href }) => (
            <Link key={label + href} href={href} className="border-b border-transparent py-1 transition hover:border-current">
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <CurrencySwitch />
          <button type="button" onClick={() => drawer.current?.showModal()} aria-label="Abrir menú" className="cursor-pointer p-2">
            <Menu className="h-6 w-6" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <dialog
        ref={drawer}
        aria-label="Menú"
        className="drawer bg-paper text-ink"
        onClick={(e) => (e.target === e.currentTarget || (e.target as HTMLElement).closest("a")) && close()}
      >
        <div className="flex h-full flex-col gap-8 overflow-y-auto p-7">
          <div className="flex items-center justify-between">
            <Logo {...brand} />
            <button type="button" onClick={close} aria-label="Cerrar menú" className="cursor-pointer p-2">
              <X strokeWidth={1.5} />
            </button>
          </div>

          <nav className="flex flex-col divide-y divide-line">
            {menu.map(({ label, href }) => (
              <Link key={label + href} href={href} className="py-3 font-serif text-3xl transition-colors hover:text-bronze">
                {label}
              </Link>
            ))}
          </nav>

          <div>
            <p className="eyebrow mb-3">Explorar</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(OPERATIONS).map(([key, text]) => (
                <Link key={key} href={`/?operacion=${key}#propiedades`} className={chip}>
                  En {text.toLowerCase()}
                </Link>
              ))}
              {Object.entries(PROPERTY_TYPES).map(([key, text]) => (
                <Link key={key} href={`/?tipo=${key}#propiedades`} className={chip}>
                  {text}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-auto space-y-3 text-sm">
            <p className="eyebrow">Contacto directo</p>
            {PHONE && <p className="text-muted">+{PHONE}</p>}
            {CONTACT_EMAIL && (
              <a href={`mailto:${CONTACT_EMAIL}`} className="block text-muted underline">
                {CONTACT_EMAIL}
              </a>
            )}
            <div className="flex gap-4 font-medium">
              {INSTAGRAM_URL && <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">Instagram</a>}
              {FACEBOOK_URL && <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer">Facebook</a>}
            </div>
            {PHONE && (
              <a href={whatsappContactUrl(PHONE, "Hola, quiero más información.")} target="_blank" rel="noopener noreferrer" className="btn w-full">
                Escribir por WhatsApp
              </a>
            )}
          </div>
        </div>
      </dialog>
    </header>
  );
}
