import { createClient } from "@supabase/supabase-js";

/**
 * Cliente anónimo para la vitrina. No usa cookies, así que ni siquiera un admin
 * logueado ve borradores en el sitio público.
 */
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
