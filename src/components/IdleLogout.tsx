"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { IDLE_MINUTES } from "@/lib/session-policy";
import { createClient } from "@/lib/supabase/client";

const KEY = "admin-last-activity";

/**
 * Cierra la sesión si no hay actividad y, mientras la haya (por ejemplo al llenar
 * un formulario largo), avisa al servidor para que no la cierre.
 */
export default function IdleLogout() {
  const isPublic = ["/admin/login", "/admin/recuperar", "/admin/clave"].includes(usePathname());

  useEffect(() => {
    if (isPublic) return;
    let lastPing = Date.now();

    // Compartido entre pestañas.
    const mark = () => localStorage.setItem(KEY, String(Date.now()));
    const last = () => Number(localStorage.getItem(KEY));

    async function tick() {
      if (Date.now() - last() > IDLE_MINUTES * 60_000) {
        await createClient().auth.signOut({ scope: "local" });
        window.location.replace("/admin/login?expirada=1");
      } else if (last() > lastPing && Date.now() - lastPing > 60_000) {
        lastPing = Date.now();
        const response = await fetch("/admin/ping", { cache: "no-store" });
        if (response.redirected) window.location.replace("/admin/login?expirada=1"); // pasó el máximo
      }
    }

    // Al volver después de mucho rato, primero se comprueba y recién después se cuenta como actividad.
    const onActivity = () => {
      if (Date.now() - last() > IDLE_MINUTES * 60_000) tick();
      else mark();
    };

    mark();
    const events = ["pointerdown", "keydown", "scroll", "touchstart"];
    events.forEach((name) => window.addEventListener(name, onActivity, { passive: true }));
    const timer = setInterval(tick, 20_000);
    return () => {
      events.forEach((name) => window.removeEventListener(name, onActivity));
      clearInterval(timer);
    };
  }, [isPublic]);

  return null;
}
