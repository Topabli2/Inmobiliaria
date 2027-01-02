"use client";

import Link from "next/link";
import { useState } from "react";
import { createRecoveryClient } from "@/lib/supabase/recovery";

export default function ForgotPasswordPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const email = String(new FormData(e.currentTarget).get("email"));
    const { error } = await createRecoveryClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/admin/clave`,
    });
    setLoading(false);
    if (error) setError("No se pudo enviar el correo. Espera unos minutos o pide ayuda al administrador.");
    else setMessage("Si el correo tiene una cuenta, te llegará un enlace para crear una contraseña nueva.");
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto mt-10 max-w-sm space-y-4 rounded-2xl border border-line bg-surface p-6">
      <h1 className="text-xl font-semibold">Recuperar contraseña</h1>
      {message ? (
        <p role="status" className="text-sm text-muted">{message}</p>
      ) : (
        <>
          <label className="label">
            Email
            <input name="email" type="email" required autoComplete="email" className="field" />
          </label>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button className="btn w-full" disabled={loading}>
            {loading ? "Enviando…" : "Enviar enlace"}
          </button>
        </>
      )}
      <Link href="/admin/login" className="block text-center text-sm text-muted underline">
        Volver al ingreso
      </Link>
    </form>
  );
}
