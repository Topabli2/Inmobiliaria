import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { normalizeContent } from "./schema";

/** Contenido publicado. Si aún no existe la tabla o no has publicado, usa el inicial. */
export const getPublishedContent = cache(async () => {
  const { data } = await createPublicClient().from("site_content").select("content").eq("id", "published").maybeSingle();
  return normalizeContent(data?.content);
});
