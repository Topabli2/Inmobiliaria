"use client";

import Link from "next/link";
import { useTransition } from "react";
import { deleteProperty, setStatus, type ActionResult } from "@/app/admin/actions";
import { STATUSES, type Status } from "@/lib/types";

export default function AdminRowActions({ id, title, status }: { id: string; title: string; status: Status }) {
  const [pending, startTransition] = useTransition();

  const run = (action: () => Promise<ActionResult>) =>
    startTransition(async () => {
      const result = await action();
      if (result.error) alert(result.error);
    });

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 md:mt-0">
      <select
        value={status}
        disabled={pending}
        aria-label={`Estado de ${title}`}
        onChange={(e) => run(() => setStatus(id, e.target.value as Status))}
        className="field w-auto text-sm"
      >
        {Object.entries(STATUSES).map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
      <Link href={`/admin/editar/${id}`} className="btn-secondary">
        Editar
      </Link>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (confirm(`¿Eliminar "${title}" y sus fotos? No se puede deshacer.`)) run(() => deleteProperty(id));
        }}
        className="btn-secondary text-red-700"
      >
        Eliminar
      </button>
    </div>
  );
}
