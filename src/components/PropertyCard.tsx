import { Bath, BedDouble, Heart, MapPin, Play, Ruler } from "lucide-react";
import Link from "next/link";
import Price from "@/components/Price";
import { formatNumber, imageUrl } from "@/lib/format";
import { OPERATIONS, type Property } from "@/lib/types";

type Props = { property: Property; uf: number | null; favorite: boolean; onToggleFavorite: () => void };

export default function PropertyCard({ property: p, uf, favorite, onToggleFavorite }: Props) {
  const m2 = p.built_m2 || p.total_m2;
  const stats = [
    [BedDouble, p.bedrooms || null, "Dormitorios"],
    [Bath, p.bathrooms || null, "Baños"],
    [Ruler, m2 ? `${formatNumber(m2)} m²` : null, "Superficie"],
  ] as const;

  return (
    <li className="group relative flex flex-col rounded-2xl border border-line bg-surface p-2.5 transition duration-500 ease-lux hover:-translate-y-1 hover:shadow-xl hover:shadow-night/5">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-line">
        {p.images[0] && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl(p.images[0])} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 ease-lux group-hover:scale-[1.03]" />
        )}
        <span className="absolute top-3 left-3 rounded-full bg-white/90 text-black px-3 py-1 text-[0.65rem] font-semibold tracking-[0.18em] uppercase backdrop-blur">
          {OPERATIONS[p.operation]}
        </span>
        {p.videos?.length > 0 && (
          <span className="absolute right-3 bottom-3 flex items-center gap-1 rounded-full bg-night/75 px-3 py-1 text-xs text-white">
            <Play className="h-3 w-3 fill-current" /> Video
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-2.5 pt-4 pb-2">
        <p className="font-serif text-3xl leading-none">
          <Price price={p.price} currency={p.currency} uf={uf} />
        </p>
        <h3 className="mt-2 line-clamp-2 font-medium">
          {/* El pseudo-elemento hace clicable toda la tarjeta. */}
          <Link href={`/propiedades/${p.id}`} className="after:absolute after:inset-0">
            {p.title}
          </Link>
        </h3>
        <p className="mt-1.5 flex items-center gap-1 text-sm text-muted">
          <MapPin className="h-3.5 w-3.5 text-bronze" strokeWidth={1.5} />
          {p.comuna}
        </p>
        <ul className="mt-auto flex flex-wrap gap-x-5 gap-y-1 border-t border-line pt-3 text-sm text-muted [li:first-child]:mt-0">
          {stats.map(
            ([Icon, value, label]) =>
              value && (
                <li key={label} title={label} className="flex items-center gap-1.5">
                  <Icon className="h-4 w-4" strokeWidth={1.25} />
                  <span className="sr-only">{label}:</span>
                  {value}
                </li>
              ),
          )}
        </ul>
      </div>

      <button
        type="button"
        onClick={onToggleFavorite}
        aria-pressed={favorite}
        aria-label={favorite ? `Quitar ${p.title} de favoritas` : `Guardar ${p.title} en favoritas`}
        className="absolute top-5 right-5 z-10 cursor-pointer rounded-full bg-white/90 text-black p-2 backdrop-blur transition duration-300 ease-lux hover:scale-110"
      >
        <Heart className={`h-4 w-4 ${favorite ? "fill-bronze text-bronze" : ""}`} strokeWidth={1.5} />
      </button>
    </li>
  );
}
