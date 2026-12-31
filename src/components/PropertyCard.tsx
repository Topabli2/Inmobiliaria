import Link from "next/link";
import { formatNumber, formatPrice, imageUrl } from "@/lib/format";
import { OPERATIONS, type Property } from "@/lib/types";

export default function PropertyCard({ property: p }: { property: Property }) {
  const m2 = p.built_m2 || p.total_m2;

  return (
    <li>
      <Link
        href={`/propiedades/${p.id}`}
        className="block overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:shadow-lg"
      >
        <div className="relative aspect-[4/3] bg-stone-200">
          {p.images[0] && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl(p.images[0])} alt={p.title} loading="lazy" className="h-full w-full object-cover" />
          )}
          <span className="absolute top-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-semibold">
            {OPERATIONS[p.operation]}
          </span>
          {p.videos?.length > 0 && (
            <span className="absolute right-3 bottom-3 rounded-full bg-black/70 px-3 py-1 text-xs text-white">▶ Video</span>
          )}
        </div>
        <div className="space-y-1 p-4">
          <p className="text-xl font-semibold">{formatPrice(p.price, p.currency)}</p>
          <h2 className="line-clamp-2 font-medium">{p.title}</h2>
          <p className="text-sm text-stone-500">{p.comuna}</p>
          <p className="flex flex-wrap gap-x-3 pt-1 text-sm text-stone-600">
            {p.bedrooms > 0 && <span>{p.bedrooms} dorm.</span>}
            {p.bathrooms > 0 && <span>{p.bathrooms} baños</span>}
            {m2 ? <span>{formatNumber(m2)} m²</span> : null}
          </p>
        </div>
      </Link>
    </li>
  );
}
