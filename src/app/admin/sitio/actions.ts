"use server";

import { revalidatePath } from "next/cache";
import { normalizeContent, type SiteContent } from "@/lib/content/schema";
import { requireSiteAdmin } from "@/lib/supabase/server";

type Result = { error: string | null };

export async function saveContent(content: SiteContent, publish: boolean): Promise<Result> {
  const supabase = await requireSiteAdmin();
  const clean = normalizeContent(content);
  const rows = (publish ? ["draft", "published"] : ["draft"]).map((id) => ({ id, content: clean }));

  const { error } = await supabase.from("site_content").upsert(rows);
  if (error) return { error: error.message };

  revalidatePath("/", "layout");
  return { error: null };
}

/** Vuelve el borrador a lo que está publicado. */
export async function discardDraft(): Promise<Result> {
  const supabase = await requireSiteAdmin();
  const { error } = await supabase.from("site_content").delete().eq("id", "draft");
  return { error: error?.message ?? null };
}
