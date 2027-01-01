import { siteImage } from "@/lib/content/images";

/** Ancho y alto de public/isotipo.png. */
const ISOTYPE_RATIO = "679 / 258";

/** Tu logo, o bien el isotipo con el nombre (primera palabra en serif grande). */
export default function Logo({ name, logo }: { name: string; logo: string }) {
  if (logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={siteImage(logo)} alt={name} className="h-10 max-w-44 object-contain" />;
  }
  const [first, ...rest] = name.split(" ");
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      {/* El dibujo se usa como máscara: toma el color del texto (blanco sobre la foto, oscuro sobre fondo claro). */}
      <span
        aria-hidden="true"
        className="h-5 shrink-0 bg-current min-[380px]:h-6 sm:h-8"
        style={{ aspectRatio: ISOTYPE_RATIO, mask: "url(/isotipo.png) center / contain no-repeat" }}
      />
      <span className="flex min-w-0 flex-col leading-none">
        <span className="truncate font-serif text-2xl">{first}</span>
        {rest.length > 0 && <span className="mt-0.5 text-[0.5rem] leading-[1.35] tracking-[0.14em] text-balance uppercase sm:text-[0.6rem] sm:tracking-[0.28em]">{rest.join(" ")}</span>}
      </span>
    </span>
  );
}
