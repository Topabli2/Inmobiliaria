import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { formatPrice, imageUrl } from "@/lib/format";
import { OPERATIONS, PROPERTY_TYPES, type Property } from "@/lib/types";

/** Pieza editorial con la propiedad publicada más reciente. */
export default function Featured({ property: p }: { property: Property }) {
  return (
    <section id="destacadas" className="shell pb-20 lg:pb-28">
      <Link href={`/propiedades/${p.id}`} className="group grid overflow-hidden rounded-3xl border border-line bg-white lg:grid-cols-[1.4fr_1fr]">
        <div className="aspect-[4/3] overflow-hidden bg-forest lg:aspect-auto lg:min-h-[30rem]">
          {p.images[0] && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl(p.images[0])} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 ease-lux group-hover:scale-[1.03]" />
          )}
        </div>
        <div className="flex flex-col justify-center gap-4 p-7 lg:p-12">
          <p className="eyebrow">Destacada · recién incorporada</p>
          <h2 className="heading">{p.title}</h2>
          <p className="text-muted">
            {PROPERTY_TYPES[p.property_type]} en {OPERATIONS[p.operation].toLowerCase()} · {p.comuna}
          </p>
          <p className="font-serif text-4xl text-forest">{formatPrice(p.price, p.currency)}</p>
          <span className="mt-2 flex items-center gap-2 text-sm font-semibold">
            Ver propiedad
            <ArrowRight className="h-4 w-4 transition duration-500 ease-lux group-hover:translate-x-2" />
          </span>
        </div>
      </Link>
    </section>
  );
}
