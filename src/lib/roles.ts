import type { User } from "@supabase/supabase-js";

/** El rol vive en app_metadata, que solo se cambia desde Supabase (SQL o clave secreta). */
export const isSiteAdmin = (user: User | null) => user?.app_metadata?.role === "admin";
