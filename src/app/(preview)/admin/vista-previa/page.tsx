import type { Metadata } from "next";
import HomeView from "@/components/site/HomeView";
import SiteFrame from "@/components/site/SiteFrame";
import { normalizeContent } from "@/lib/content/schema";
import { getUf } from "@/lib/uf";
import { requireSiteAdmin } from "@/lib/supabase/server";
import type { Property } from "@/lib/types";

export const metadata: Metadata = { title: "Vista previa", robots: { index: false } };

export default async function PreviewPage() {
  const supabase = await requireSiteAdmin();
  const [content, properties, uf] = await Promise.all([
    supabase.from("site_content").select("id, content"),
    supabase.from("properties").select("*").eq("status", "publicada").order("created_at", { ascending: false }),
    getUf(),
  ]);
  const rows = content.data ?? [];
  const current = rows.find((r) => r.id === "draft") ?? rows.find((r) => r.id === "published");
  const site = normalizeContent(current?.content);
  const published = (properties.data ?? []) as Property[];
  const empty = { q: "", operacion: "", tipo: "", comuna: "", moneda: "", min: "", max: "" };

  return (
    <SiteFrame content={site}>
      <HomeView content={site} published={published} results={published} filters={empty} uf={uf} />
      <p className="fixed bottom-4 left-4 z-40 rounded-full bg-amber-300 px-4 py-2 text-xs font-semibold text-black shadow-lg">
        Vista previa del borrador. Los enlaces y filtros llevan al sitio publicado.
      </p>
    </SiteFrame>
  );
}
