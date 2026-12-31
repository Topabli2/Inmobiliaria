import { Suspense } from "react";
import Footer from "@/components/site/Footer";
import Navbar from "@/components/site/Navbar";
import WhatsAppButton from "@/components/site/WhatsAppButton";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense>
        <Navbar />
      </Suspense>
      <main>{children}</main>
      <Footer />
      <WhatsAppButton />
    </>
  );
}
