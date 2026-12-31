import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import Gallery from "@/components/Gallery";
import ShareButtons from "@/components/ShareButtons";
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

  const features = [
    ["m² construidos", p.built_m2 ? formatNumber(p.built_m2) : null],
    ["m² totales", p.total_m2 ? formatNumber(p.total_m2) : null],
    ["Dormitorios", p.bedrooms || null],
    ["Baños", p.bathrooms || null],
    ["Estacionamientos", p.parking_spots || null],
  ].filter(([, value]) => value !== null);

  return (
    <article className="pb-24 lg:pb-0">
      <Link href="/" className="text-sm text-stone-500 hover:text-stone-900">
        ← Volver
      </Link>

      <div className="mt-3 grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div className="min-w-0 space-y-8">
          <Gallery images={p.images.map(imageUrl)} title={p.title} />

          <section>
            <p className="text-sm font-medium text-stone-500">
              {PROPERTY_TYPES[p.property_type]} en {OPERATIONS[p.operation].toLowerCase()}
            </p>
            <h1 className="text-2xl font-semibold">{p.title}</h1>
            <p className="mt-2 text-3xl font-bold">{formatPrice(p.price, p.currency)}</p>
          </section>

          {p.videos?.length > 0 && (
            <section>
              <h2 className="mb-2 text-lg font-semibold">Videos</h2>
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
                <div key={label} className="rounded-xl border border-stone-200 bg-white p-3">
                  <dt className="text-xs text-stone-500">{label}</dt>
                  <dd className="text-lg font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          )}

          {p.description && (
            <section>
              <h2 className="mb-2 text-lg font-semibold">Descripción</h2>
              <div
                className="rich break-words"
                dangerouslySetInnerHTML={{ __html: toSafeHtml(p.description) }}
              />
            </section>
          )}

          <section>
            <h2 className="mb-2 text-lg font-semibold">Ubicación referencial</h2>
            <p className="text-stone-700">{[p.sector, p.comuna, p.city_region].filter(Boolean).join(", ")}</p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-semibold">Compartir</h2>
            <ShareButtons url={`${SITE_URL}/propiedades/${p.id}`} title={p.title} />
          </section>
        </div>

        {/* Fijo abajo en celular, columna lateral en escritorio */}
        <aside className="fixed inset-x-0 bottom-0 z-10 border-t border-stone-200 bg-white p-3 lg:static lg:self-start lg:rounded-2xl lg:border lg:p-5">
          <a
            href={whatsappUrl(p.contact_phone, p.title, p.id)}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-xl bg-green-700 px-4 py-3 text-center text-lg font-semibold text-white hover:bg-green-800"
          >
            Consultar por WhatsApp
          </a>
        </aside>
      </div>
    </article>
  );
}
