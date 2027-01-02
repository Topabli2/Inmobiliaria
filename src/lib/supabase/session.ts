import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSiteAdmin } from "@/lib/roles";
import { ACTIVITY_COOKIE, activityCookieOptions, checkSession } from "@/lib/session-policy";

/** Refresca la sesión y protege las rutas /admin. */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  // Recuperar contraseña se usa sin haber iniciado sesión.
  if (["/admin/recuperar", "/admin/clave"].includes(request.nextUrl.pathname)) return response;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet, headers) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    },
  );

  // getUser() valida el token contra Supabase (no confía solo en la cookie).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isLogin = path === "/admin/login";

  function redirectTo(pathname: string, search = "") {
    const url = request.nextUrl.clone();
    url.pathname = pathname;
    url.search = search;
    // 303 para que un formulario enviado no se reenvíe como POST a la otra página.
    const redirect = NextResponse.redirect(url, request.method === "GET" ? 307 : 303);
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  }

  if (!user) return isLogin ? response : redirectTo("/admin/login");

  const {
    data: { session },
  } = await supabase.auth.getSession();
  const check = session && checkSession(session.access_token, user.last_sign_in_at, request.cookies.get(ACTIVITY_COOKIE)?.value);

  if (!check || check.expired) {
    await supabase.auth.signOut({ scope: "local" }); // borra las cookies de este navegador
    const result = isLogin ? response : redirectTo("/admin/login", "?expirada=1");
    result.cookies.delete(ACTIVITY_COOKIE);
    return result;
  }

  const editorOnly = path.startsWith("/admin/sitio") || path.startsWith("/admin/vista-previa");
  const result = isLogin || (editorOnly && !isSiteAdmin(user)) ? redirectTo("/admin") : response;
  result.cookies.set(ACTIVITY_COOKIE, check.activity, activityCookieOptions);
  return result;
}
