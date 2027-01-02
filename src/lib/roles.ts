import type { User } from "@supabase/supabase-js";

/** El rol vive en app_metadata, que solo se cambia desde Supabase (SQL o clave secreta). */
export const isSiteAdmin = (user: User | null) => user?.app_metadata?.role === "admin";

/** Editar o eliminar una propiedad: su dueño o el administrador (la base de datos lo exige). */
export const canManage = (user: User | null, property: { created_by: string | null }) =>
  isSiteAdmin(user) || (!!user && property.created_by === user.id);
