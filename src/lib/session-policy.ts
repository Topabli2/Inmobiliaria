/** Tiempos de sesión. Cámbialos aquí. */
export const IDLE_MINUTES = 30; // sin actividad
export const MAX_HOURS = 12; // desde que se escribió la contraseña, aunque se esté usando

export const ACTIVITY_COOKIE = "admin-activity";

type Claims = { session_id?: string; amr?: { timestamp: number }[] };

function decode(token: string): Claims {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch {
    return {};
  }
}

/**
 * Evalúa una sesión ya validada con getUser(). Devuelve si venció y el valor
 * de la cookie de actividad a guardar.
 */
export function checkSession(token: string, lastSignIn: string | undefined, cookie: string | undefined) {
  const claims = decode(token);
  const now = Date.now();
  // "amr" viene firmado dentro del token y no cambia al refrescarlo.
  const login = claims.amr?.[0]?.timestamp ? claims.amr[0].timestamp * 1000 : Date.parse(lastSignIn ?? "") || 0;
  const id = claims.session_id ?? "session";
  const [cookieId, cookieTime] = (cookie ?? "").split(":");
  // Sin cookie de esta sesión se cuenta desde el inicio de sesión (nunca alarga el plazo).
  const last = cookieId === id ? Math.max(Number(cookieTime) || 0, login) : login;

  return {
    expired: now - login > MAX_HOURS * 3_600_000 || now - last > IDLE_MINUTES * 60_000,
    activity: `${id}:${now}`,
  };
}

export const activityCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: MAX_HOURS * 3600,
};
