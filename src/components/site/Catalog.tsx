"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import PropertyCard from "@/components/PropertyCard";
import type { Property } from "@/lib/types";

const KEY = "favoritas";

/** Grilla de resultados. Las favoritas se guardan solo en el navegador de cada visitante. */
export default function Catalog({ properties, uf }: { properties: Property[]; uf: number | null }) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(saved)) setFavorites(saved);
    } catch {}
  }, []);

  function toggle(id: string) {
    const next = favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id];
    setFavorites(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  }

  const visible = onlyFavorites ? properties.filter((p) => favorites.includes(p.id)) : properties;

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {visible.length} {visible.length === 1 ? "propiedad" : "propiedades"}
        </p>
        <button type="button" onClick={() => setOnlyFavorites(!onlyFavorites)} aria-pressed={onlyFavorites} className="btn-secondary aria-pressed:border-bronze aria-pressed:text-bronze">
          <Heart className="h-4 w-4" strokeWidth={1.5} /> Favoritas
        </button>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface px-6 py-16 text-center">
          <p className="font-serif text-3xl">{onlyFavorites ? "Aún no tienes favoritas aquí" : "No encontramos propiedades"}</p>
          <p className="mt-2 text-sm text-muted">
            {onlyFavorites ? "Toca el corazón de una propiedad para guardarla." : "Prueba con otros filtros."}
          </p>
          {!onlyFavorites && (
            <Link href="/#propiedades" className="btn mt-6">
              Ver todas
            </Link>
          )}
        </div>
      ) : (
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              uf={uf}
              favorite={favorites.includes(property.id)}
              onToggleFavorite={() => toggle(property.id)}
            />
          ))}
        </ul>
      )}
    </>
  );
}
