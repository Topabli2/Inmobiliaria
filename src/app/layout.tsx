import type { Metadata } from "next";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/plus-jakarta-sans";
import { DEFAULT_CONTENT } from "@/lib/content/schema";
import { SITE_URL } from "@/lib/format";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: DEFAULT_CONTENT.brand.name,
  description: "Propiedades en venta y arriendo.",
};

const PREFERENCES = `try{var d=document.documentElement,t=localStorage.getItem("theme"),c=localStorage.getItem("currency");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))d.classList.add("dark");if(c==="CLP"||c==="UF")d.dataset.cur=c}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CL" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Antes de pintar: aplica el modo y la moneda que eligió el visitante. */}
        <script dangerouslySetInnerHTML={{ __html: PREFERENCES }} />
      </head>
      <body className="min-h-screen bg-paper font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
