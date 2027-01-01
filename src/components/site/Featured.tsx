import { ArrowRight } from "lucide-react";
import Link from "next/link";
import Price from "@/components/Price";
import { imageUrl } from "@/lib/format";
import { OPERATIONS, PROPERTY_TYPES, type Property } from "@/lib/types";

/** Pieza editorial con una propiedad destacada. */
export default function Featured({ property: p, id, label, uf }: { property: Property; id: string; label: string; uf: number | null }) {
  return (
    <section id={id} className="shell py-10">
      <Link href={`/propiedades/${p.id}`} className="group grid overflow-hidden rounded-3xl border border-line bg-surface lg:grid-cols-[1.4fr_1fr]">
        <div className="aspect-[4/3] overflow-hidden bg-forest lg:aspect-auto lg:min-h-[30rem]">
          {p.images[0] && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl(p.images[0])} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 ease-lux group-hover:scale-[1.03]" />
          )}
        </div>
        <div className="flex flex-col justify-center gap-4 p-7 lg:p-12">
          {label && <p className="eyebrow">{label}</p>}
          <h2 className="heading">{p.title}</h2>
          <p className="text-muted">
            {PROPERTY_TYPES[p.property_type]} en {OPERATIONS[p.operation].toLowerCase()} · {p.comuna}
          </p>
          <p className="text-brand font-serif text-4xl">
            <Price price={p.price} currency={p.currency} uf={uf} />
          </p>
          <span className="mt-2 flex items-center gap-2 text-sm font-semibold">
            Ver propiedad
            <ArrowRight className="h-4 w-4 transition duration-500 ease-lux group-hover:translate-x-2" />
          </span>
        </div>
      </Link>
    </section>
  );
}
