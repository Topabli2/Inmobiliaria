import { Suspense } from "react";
import Footer from "@/components/site/Footer";
import Navbar from "@/components/site/Navbar";
import WhatsAppButton from "@/components/site/WhatsAppButton";
import type { SiteContent } from "@/lib/content/schema";

/** Menú, pie de página y colores elegidos en el editor. */
export default function SiteFrame({ content, children }: { content: SiteContent; children: React.ReactNode }) {
  const { theme } = content;
  const colors = {
    "--color-forest": theme.primary,
    "--color-bronze": theme.accent,
    "--site-paper": theme.background,
    "--color-night": theme.dark,
  } as React.CSSProperties;

  return (
    <div data-site style={colors} className="min-h-screen bg-paper">
      <Suspense>
        <Navbar brand={content.brand} menu={content.menu} contact={content.contact} />
      </Suspense>
      <main>{children}</main>
      <Footer content={content} />
      <WhatsAppButton phone={content.contact.whatsapp} />
    </div>
  );
}
