import Catalog from "@/components/site/Catalog";
import Categories from "@/components/site/Categories";
import Featured from "@/components/site/Featured";
import { siteImage } from "@/lib/content/images";
import type { Block } from "@/lib/content/schema";
import { toSafeHtml } from "@/lib/description";
import { imageUrl } from "@/lib/format";
import { whatsappContactUrl } from "@/lib/social";
import { PROPERTY_TYPES, type Property, type PropertyType } from "@/lib/types";

type Props = { block: Block; published: Property[]; results: Property[]; phone: string; uf: number | null };

function Heading({ block }: { block: Block }) {
  if (!block.eyebrow && !block.title) return null;
  return (
    <div className="mb-10">
      {block.eyebrow && <p className="eyebrow">{block.eyebrow}</p>}
      {block.title && <h2 className="heading mt-3 max-w-2xl break-words">{block.title}</h2>}
    </div>
  );
}

const Rich = ({ html }: { html: string }) =>
  html ? <div className="rich break-words" dangerouslySetInnerHTML={{ __html: toSafeHtml(html) }} /> : null;

function youtubeId(url: string) {
  return url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/)?.[1];
}

export default function BlockView({ block, published, results, phone, uf }: Props) {
  const section = "shell py-16 lg:py-24";

  switch (block.type) {
    case "catalogo":
      return (
        <section id={block.id} className={section}>
          <Heading block={block} />
          <Catalog properties={results} uf={uf} />
        </section>
      );

    case "categorias": {
      const data = Object.fromEntries(
        Object.keys(PROPERTY_TYPES).map((type) => {
          const ofType = published.filter((p) => p.property_types?.includes(type as PropertyType));
          const own = block.typeImages[type as PropertyType];
          const cover = ofType.find((p) => p.images.length > 0)?.images[0];
          return [type, { count: ofType.length, image: own ? siteImage(own) : cover ? imageUrl(cover) : null }];
        }),
      ) as Record<PropertyType, { count: number; image: string | null }>;
      return (
        <section id={block.id} className={section}>
          <Heading block={block} />
          <Categories data={data} />
        </section>
      );
    }

    case "destacada": {
      // La elegida; si no hay (o ya no está publicada), la más reciente con foto.
      const property =
        published.find((p) => p.id === block.propertyId) ?? published.find((p) => p.images.length > 0) ?? published[0];
      return property ? <Featured uf={uf} id={block.id} label={block.eyebrow} property={property} /> : null;
    }

    case "texto":
      return (
        <section id={block.id} className={section}>
          <div className="max-w-3xl">
            <Heading block={block} />
            <Rich html={block.html} />
          </div>
        </section>
      );

    case "imagen-texto":
      return (
        <section id={block.id} className={`${section} grid items-center gap-10 lg:grid-cols-2`}>
          {block.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={siteImage(block.image)} alt="" loading="lazy" className={`aspect-[4/3] w-full rounded-2xl object-cover ${block.imageRight ? "lg:order-last" : ""}`} />
          )}
          <div className="min-w-0">
            <Heading block={block} />
            <Rich html={block.html} />
          </div>
        </section>
      );

    case "galeria":
      return (
        <section id={block.id} className={section}>
          <Heading block={block} />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {block.images.map((path, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={`${path}-${i}`} src={siteImage(path)} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover" />
            ))}
          </div>
        </section>
      );

    case "video": {
      const id = youtubeId(block.videoUrl);
      return id ? (
        <section id={block.id} className={section}>
          <Heading block={block} />
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}`}
            title={block.title || "Video"}
            allow="encrypted-media; picture-in-picture; fullscreen"
            loading="lazy"
            className="aspect-video w-full rounded-2xl bg-night"
          />
        </section>
      ) : null;
    }

    case "pilares":
      return (
        <section id={block.id} className="border-y border-line bg-surface py-16 lg:py-24">
          <div className="shell">
            <Heading block={block} />
            <ol className="grid gap-10 md:grid-cols-3">
              {block.items.map((item, i) => (
                <li key={i} className="min-w-0 border-t border-line pt-6 break-words">
                  <span className="font-serif text-6xl text-bronze">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-muted">{item.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      );

    case "banner": {
      // Sin link propio, el botón abre WhatsApp.
      const href = block.buttonLink || whatsappContactUrl(phone, "Hola! quisiera su asesoría por favor.");
      return (
        <section id={block.id} className="shell py-16">
          <div className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-forest p-8 text-white sm:p-12 lg:flex-row lg:items-center">
            <div className="min-w-0 break-words">
              <h2 className="font-serif text-4xl sm:text-5xl">{block.title}</h2>
              {block.text && <p className="mt-3 text-white/80">{block.text}</p>}
            </div>
            {block.buttonText && href && (
              <a
                href={href}
                {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="btn shrink-0 !bg-white !px-8 !py-3.5 !text-forest"
              >
                {block.buttonText}
              </a>
            )}
          </div>
        </section>
      );
    }
  }
}
