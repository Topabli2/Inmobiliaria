"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useRef } from "react";
import Filters, { type SearchFilters } from "@/components/Filters";

/** Cápsula flotante en escritorio; en móvil, un botón que abre el panel de filtros. */
export default function SearchPanel({ filters, comunas }: { filters: SearchFilters; comunas: string[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const active = Object.values(filters).filter(Boolean).length;
  const close = () => dialog.current?.close();

  return (
    <div className="shell relative z-10 -mt-12 lg:-mt-20">
      <div className="hidden rounded-3xl border border-white/60 bg-surface/85 p-3 shadow-2xl shadow-night/15 backdrop-blur-xl lg:block">
        <Filters filters={filters} comunas={comunas} />
      </div>

      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-line bg-surface py-4 font-semibold shadow-xl shadow-night/15 lg:hidden"
      >
        <SlidersHorizontal className="h-4 w-4 text-bronze" />
        Filtrar propiedades
        {active > 0 && <span className="rounded-full bg-forest px-2 text-xs text-white">{active}</span>}
      </button>

      <dialog
        ref={dialog}
        aria-label="Filtros"
        className="drawer bg-paper text-ink"
        // Cierra al tocar fuera o al usar "Limpiar".
        onClick={(e) => (e.target === e.currentTarget || (e.target as HTMLElement).closest("a")) && close()}
      >
        <div className="h-full overflow-y-auto p-5">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-serif text-3xl">Filtrar propiedades</h2>
            <button type="button" onClick={close} aria-label="Cerrar filtros" className="cursor-pointer p-2">
              <X strokeWidth={1.5} />
            </button>
          </div>
          <Filters filters={filters} comunas={comunas} />
        </div>
      </dialog>
    </div>
  );
}
