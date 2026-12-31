import { SITE_NAME } from "@/lib/format";

export default function Hero({ image }: { image: string | null }) {
  return (
    <section className="relative flex h-[85vh] min-h-[34rem] items-end overflow-hidden bg-forest">
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
      )}
      <div className="absolute inset-0 bg-linear-to-t from-night/85 via-night/35 to-night/55" />
      <div className="shell relative pb-28 text-white lg:pb-44">
        <p className="mb-4 text-xs font-semibold tracking-[0.28em] uppercase opacity-90">{SITE_NAME}</p>
        <h1 className="max-w-3xl font-serif text-5xl leading-[1.02] sm:text-7xl xl:text-[5.25rem]">
          Propiedades con carácter en el <em>sur del mundo</em>
        </h1>
        <p className="mt-5 max-w-lg text-base text-white/85">
          Casas, departamentos, parcelas y espacios comerciales en venta y arriendo.
        </p>
      </div>
    </section>
  );
}
