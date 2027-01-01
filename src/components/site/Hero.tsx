import type { SiteContent } from "@/lib/content/schema";

type Props = { hero: SiteContent["hero"]; name: string; image: string | null; video: string };

export default function Hero({ hero, name, image, video }: Props) {
  return (
    <section className="relative flex h-[85vh] min-h-[34rem] items-end overflow-hidden bg-forest">
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
      )}
      {video && (
        // Silenciado y en línea: es la única forma en que los celulares lo reproducen solo.
        <video
          key={video}
          src={video}
          poster={image ?? undefined}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden"
        />
      )}
      <div className="absolute inset-0 bg-linear-to-t from-night/85 via-night/35 to-night/55" />
      <div className="shell relative pb-28 text-white lg:pb-44">
        <p className="mb-4 text-xs font-semibold tracking-[0.28em] uppercase opacity-90">{name}</p>
        <h1 className="max-w-3xl font-serif text-5xl leading-[1.02] break-words sm:text-7xl xl:text-[5.25rem]">
          {hero.title} <em>{hero.highlight}</em>
        </h1>
        <p className="mt-5 max-w-lg text-base text-white/85">{hero.subtitle}</p>
      </div>
    </section>
  );
}
