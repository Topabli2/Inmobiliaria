import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { PROPERTY_TYPES, type PropertyType } from "@/lib/types";

const TILES: [PropertyType, string, string][] = [
  ["casa", "Casas", "col-span-2 row-span-2"],
  ["departamento", "Departamentos", "col-span-2"],
  ["parcela", "Parcelas", ""],
  ["terreno", "Terrenos", ""],
  ["comercial", "Comercial", "col-span-2 lg:col-span-4"],
];

export default function Categories({ data }: { data: Record<PropertyType, { count: number; image: string | null }> }) {
  return (
    <section className="shell py-20 lg:py-28">
      <p className="eyebrow">Exploración rápida</p>
      <h2 className="heading mt-3 mb-10">Encuentra tu forma de habitar</h2>
      <div className="grid auto-rows-[11rem] grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:auto-rows-[15rem]">
        {TILES.map(([type, title, span]) => {
          const { count, image } = data[type];
          return (
            <Link
              key={type}
              href={`/?tipo=${type}#propiedades`}
              aria-label={`${PROPERTY_TYPES[type]}: ${count} disponibles`}
              className={`group relative overflow-hidden rounded-2xl bg-linear-to-br from-forest to-night text-white ${span}`}
            >
              {image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-lux group-hover:scale-[1.03]" />
              )}
              <div className="absolute inset-0 bg-linear-to-t from-night/80 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 sm:p-5">
                <div className="min-w-0">
                  <h3 className="font-serif text-2xl sm:text-3xl">{title}</h3>
                  <p className="text-xs text-white/80">
                    {count} {count === 1 ? "disponible" : "disponibles"}
                  </p>
                </div>
                <ArrowUpRight className="hidden h-5 w-5 shrink-0 transition duration-500 ease-lux group-hover:translate-x-1 group-hover:-translate-y-1 sm:block" />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
