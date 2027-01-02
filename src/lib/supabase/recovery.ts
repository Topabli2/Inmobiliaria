import { createClient } from "@supabase/supabase-js";

/**
 * Cliente aparte para recuperar la contraseña: no guarda sesión ni cookies, y el
 * enlace del correo funciona aunque se abra en otro equipo (flujo "implicit").
 */
export const createRecoveryClient = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
