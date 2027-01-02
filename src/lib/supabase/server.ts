import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isSiteAdmin } from "@/lib/roles";
import { ACTIVITY_COOKIE, checkSession } from "@/lib/session-policy";

/** Cliente con la sesión del admin (panel y server actions). */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Los Server Components no pueden escribir cookies; el proxy ya refresca la sesión.
          }
        },
      },
    },
  );
}

/** Sesión válida y no vencida. Las server actions también pasan por aquí. */
async function requireSession() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const {
    data: { session },
  } = await supabase.auth.getSession();
  const activity = (await cookies()).get(ACTIVITY_COOKIE)?.value;
  if (!session || checkSession(session.access_token, user.last_sign_in_at, activity).expired) {
    redirect("/admin/login?expirada=1");
  }
  return { supabase, user };
}

/** Agentes y administrador: gestión de propiedades. */
export async function requireAdmin() {
  return (await requireSession()).supabase;
}

/** Solo el administrador: editor del sitio. */
export async function requireSiteAdmin() {
  const { supabase, user } = await requireSession();
  if (!isSiteAdmin(user)) redirect("/admin");
  return supabase;
}
