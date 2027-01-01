"use client";

import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { whatsappContactUrl } from "@/lib/social";

export default function WhatsAppButton({ phone }: { phone: string }) {
  const url = whatsappContactUrl(phone, "Hola, quiero más información.");
  // La ficha de cada propiedad ya tiene su propio botón de consulta.
  if (usePathname().startsWith("/propiedades/") || !url) return null;

  return (
    <a href={url} target="_blank" rel="noopener noreferrer" aria-label="Escribir por WhatsApp" className="fixed right-4 bottom-4 z-20 rounded-full bg-forest p-3.5 text-white shadow-lg ring-1 ring-white/30 transition duration-500 ease-lux hover:scale-110">
      <MessageCircle className="h-6 w-6" strokeWidth={1.5} />
    </a>
  );
}
