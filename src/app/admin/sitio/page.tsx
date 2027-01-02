import type { Metadata } from "next";
import Link from "next/link";
import SiteEditor from "@/components/editor/SiteEditor";
import { normalizeContent } from "@/lib/content/schema";
import { requireSiteAdmin } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Editor del sitio", robots: { index: false } };

export default async function SiteEditorPage() {
  const supabase = await requireSiteAdmin();
  const [content, properties] = await Promise.all([
    supabase.from("site_content").select("id, content"),
    supabase.from("properties").select("id, title").eq("status", "publicada").order("created_at", { ascending: false }),
  ]);

  const rows = content.data ?? [];
  const current = rows.find((r) => r.id === "draft") ?? rows.find((r) => r.id === "published");

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-4xl">Editor del sitio</h1>
        <Link href="/admin" className="btn-secondary">
          ← Propiedades
        </Link>
      </div>
      {content.error ? (
        <p role="alert" className="rounded-xl border border-line bg-surface p-5">
          No se pudo leer el contenido. ¿Ejecutaste <code>03-editor.sql</code> en Supabase? Detalle: {content.error.message}
        </p>
      ) : (
        <SiteEditor initial={normalizeContent(current?.content)} properties={properties.data ?? []} />
      )}
    </>
  );
}
