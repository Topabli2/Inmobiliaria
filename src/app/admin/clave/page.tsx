"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createRecoveryClient } from "@/lib/supabase/recovery";

type State = "checking" | "ready" | "invalid" | "done";

/** Destino del enlace del correo: define la contraseña nueva. */
export default function NewPasswordPage() {
  const client = useRef<ReturnType<typeof createRecoveryClient>>(null);
  const [state, setState] = useState<State>("checking");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (client.current) return;
    const supabase = (client.current = createRecoveryClient());
    const hash = new URLSearchParams(window.location.hash.slice(1));
    // Los tokens no deben quedar en la barra de direcciones ni en el historial.
    window.history.replaceState(null, "", window.location.pathname);
    const access_token = hash.get("access_token");
    const refresh_token = hash.get("refresh_token");
    if (hash.get("type") !== "recovery" || !access_token || !refresh_token) return setState("invalid");
    supabase.auth.setSession({ access_token, refresh_token }).then(({ error }) => setState(error ? "invalid" : "ready"));
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password"));
    if (password !== String(form.get("repeat"))) return setError("Las contraseñas no coinciden.");

    setLoading(true);
    const { error } = await client.current!.auth.updateUser({ password });
    if (error) {
      setError("No se pudo cambiar. Usa una contraseña más larga y distinta de la anterior.");
      setLoading(false);
      return;
    }
    await client.current!.auth.signOut(); // cierra las demás sesiones de la cuenta
    setState("done");
  }

  return (
    <div className="mx-auto mt-10 max-w-sm space-y-4 rounded-2xl border border-line bg-surface p-6">
      <h1 className="text-xl font-semibold">Contraseña nueva</h1>
      {state === "checking" && <p className="text-sm text-muted">Comprobando el enlace…</p>}
      {state === "invalid" && (
        <p className="text-sm text-muted">
          El enlace no es válido o ya venció. <Link href="/admin/recuperar" className="underline">Pide uno nuevo</Link>.
        </p>
      )}
      {state === "done" && (
        <p role="status" className="text-sm text-muted">
          Contraseña cambiada. <Link href="/admin/login" className="underline">Ingresar</Link>
        </p>
      )}
      {state === "ready" && (
        <form onSubmit={onSubmit} className="space-y-4">
          <label className="label">
            Contraseña nueva
            <input name="password" type="password" required minLength={10} autoComplete="new-password" className="field" />
          </label>
          <label className="label">
            Repetir contraseña
            <input name="repeat" type="password" required minLength={10} autoComplete="new-password" className="field" />
          </label>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button className="btn w-full" disabled={loading}>
            {loading ? "Guardando…" : "Guardar contraseña"}
          </button>
        </form>
      )}
    </div>
  );
}
