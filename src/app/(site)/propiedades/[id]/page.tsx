import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import Gallery from "@/components/Gallery";
import Price from "@/components/Price";
import ShareButtons from "@/components/ShareButtons";
import { getPublishedContent } from "@/lib/content/get";
import { getUf } from "@/lib/uf";
import { toSafeHtml } from "@/lib/description";
import { SITE_URL, formatNumber, formatPrice, imageUrl, videoUrl, whatsappUrl } from "@/lib/format";
import { createPublicClient } from "@/lib/supabase/public";
import { OPERATIONS, PROPERTY_TYPES, UUID_RE, type Property } from "@/lib/types";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

const getProperty = cache(async (id: string) => {
  if (!UUID_RE.test(id)) return null;
  const { data, error } = await createPublicClient()
    .from("properties")
    .select("*")
    .eq("id", id)
    .eq("status", "publicada")
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as Property | null;
});

/** Vista previa al compartir el link en WhatsApp o Instagram. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const property = await getProperty((await params).id);
  if (!property) return { title: "No disponible" };

  const description = `${OPERATIONS[property.operation]} · ${formatPrice(property.price, property.currency)} · ${property.comuna}`;
  return {
    title: property.title,
    description,
    openGraph: {
      title: property.title,
      description,
      images: property.images[0] ? [imageUrl(property.images[0])] : [],
    },
  };
}

export default async function PropertyPage({ params }: Props) {
  const p = await getProperty((await params).id);
  if (!p) notFound();
  const { contact } = await getPublishedContent();

  const features = [
    ["m² construidos", p.built_m2 ? formatNumber(p.built_m2) : null],
    ["m² totales", p.total_m2 ? formatNumber(p.total_m2) : null],
    ["Dormitorios", p.bedrooms || null],
    ["Baños", p.bathrooms || null],
    ["Estacionamientos", p.parking_spots || null],
  ].filter(([, value]) => value !== null);

  return (
    <article className="shell pt-24 pb-28 lg:pb-20">
      <Link href="/#propiedades" className="text-sm font-medium text-muted transition hover:text-ink">
        ← Volver al catálogo
      </Link>

      <div className="mt-3 grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div className="min-w-0 space-y-8">
          <Gallery images={p.images.map(imageUrl)} title={p.title} />

          <section>
            <p className="eyebrow">
              {PROPERTY_TYPES[p.property_type]} en {OPERATIONS[p.operation].toLowerCase()}
            </p>
            <h1 className="heading mt-3">{p.title}</h1>
            <p className="text-brand mt-4 font-serif text-4xl">
              <Price price={p.price} currency={p.currency} uf={(await getUf())?.value ?? null} />
            </p>
          </section>

          {p.videos?.length > 0 && (
            <section>
              <h2 className="mb-2 font-serif text-3xl">Videos</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {p.videos.map((path) => (
                  <video
                    key={path}
                    src={`${videoUrl(path)}#t=0.1`}
                    controls
                    playsInline
                    preload="metadata"
                    className="max-h-[75vh] w-full rounded-2xl bg-black"
                  />
                ))}
              </div>
            </section>
          )}

          {features.length > 0 && (
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {features.map(([label, value]) => (
                <div key={label} className="rounded-xl border border-line bg-surface p-3">
                  <dt className="text-xs text-muted">{label}</dt>
                  <dd className="font-serif text-2xl">{value}</dd>
                </div>
              ))}
            </dl>
          )}

          {p.description && (
            <section>
              <h2 className="mb-2 font-serif text-3xl">Descripción</h2>
              <div
                className="rich break-words"
                dangerouslySetInnerHTML={{ __html: toSafeHtml(p.description) }}
              />
            </section>
          )}

          <section>
            <h2 className="mb-2 font-serif text-3xl">Ubicación referencial</h2>
            <p className="text-muted">{[p.sector, p.comuna, p.city_region].filter(Boolean).join(", ")}</p>
          </section>

          <section>
            <h2 className="mb-2 font-serif text-3xl">Compartir</h2>
            <ShareButtons url={`${SITE_URL}/propiedades/${p.id}`} title={p.title} />
          </section>
        </div>

        {/* Fijo abajo en celular, columna lateral en escritorio */}
        <aside className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface p-3 lg:sticky lg:top-24 lg:self-start lg:rounded-2xl lg:border lg:p-5">
          <a
            href={whatsappUrl(p.contact_phone || contact.whatsapp, p.title, p.id)}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-full bg-forest px-4 py-3.5 text-center font-semibold text-white transition duration-300 ease-lux hover:bg-night"
          >
            Consultar por WhatsApp
          </a>
        </aside>
      </div>
    </article>
  );
}
