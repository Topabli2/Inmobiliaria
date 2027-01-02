"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [expired, setExpired] = useState(false);

  useEffect(() => setExpired(new URLSearchParams(window.location.search).has("expirada")), []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const form = new FormData(e.currentTarget);
    const { error } = await createClient().auth.signInWithPassword({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });

    if (error) {
      setError("No se pudo iniciar sesión. Revisa el email y la contraseña.");
      setLoading(false);
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto mt-10 max-w-sm space-y-4 rounded-2xl border border-line bg-surface p-6">
      <h1 className="text-xl font-semibold">Administración</h1>
      {expired && (
        <p role="status" className="text-sm text-muted">
          Tu sesión se cerró por seguridad. Vuelve a ingresar.
        </p>
      )}
      <label className="label">
        Email
        <input name="email" type="email" required autoComplete="email" className="field" />
      </label>
      <label className="label">
        Contraseña
        <input name="password" type="password" required autoComplete="current-password" className="field" />
      </label>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <button className="btn w-full" disabled={loading}>
        {loading ? "Entrando…" : "Entrar"}
      </button>
      <Link href="/admin/recuperar" className="block text-center text-sm text-muted underline">
        ¿Olvidaste tu contraseña?
      </Link>
    </form>
  );
}
