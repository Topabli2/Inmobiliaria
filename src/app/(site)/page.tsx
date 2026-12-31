import type { SearchFilters } from "@/components/Filters";
import Catalog from "@/components/site/Catalog";
import Categories from "@/components/site/Categories";
import Closing from "@/components/site/Closing";
import Featured from "@/components/site/Featured";
import Hero from "@/components/site/Hero";
import SearchPanel from "@/components/site/SearchPanel";
import { imageUrl } from "@/lib/format";
import { parseAmount } from "@/lib/money";
import { createPublicClient } from "@/lib/supabase/public";
import { CURRENCIES, OPERATIONS, PROPERTY_TYPES, type Property, type PropertyType } from "@/lib/types";

export const dynamic = "force-dynamic";

type RawParams = Record<string, string | string[] | undefined>;

function parseFilters(params: RawParams): SearchFilters {
  const get = (key: string) => (typeof params[key] === "string" ? (params[key] as string).trim() : "");
  const oneOf = (value: string, options: object) => (Object.hasOwn(options, value) ? value : "");
  const amount = (value: string) => {
    const number = parseAmount(value);
    return value && Number.isFinite(number) && number >= 0 ? String(number) : "";
  };

  return {
    q: get("q").slice(0, 80),
    operacion: oneOf(get("operacion"), OPERATIONS),
    tipo: oneOf(get("tipo"), PROPERTY_TYPES),
    comuna: get("comuna"),
    moneda: oneOf(get("moneda"), CURRENCIES),
    min: amount(get("min")),
    max: amount(get("max")),
  };
}

export default async function HomePage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const filters = parseFilters(await searchParams);
  const supabase = createPublicClient();

  let query = supabase
    .from("properties")
    .select("*")
    .eq("status", "publicada")
    .order("created_at", { ascending: false });

  // Se quitan los caracteres con significado especial en los filtros de Supabase.
  const text = filters.q.replace(/[,()"\\%*_]/g, " ").trim();
  if (text) query = query.or(`title.ilike.%${text}%,sector.ilike.%${text}%,description.ilike.%${text}%`);
  if (filters.operacion) query = query.eq("operation", filters.operacion);
  if (filters.tipo) query = query.eq("property_type", filters.tipo);
  if (filters.comuna) query = query.eq("comuna", filters.comuna);
  // Un rango de precio solo tiene sentido dentro de una misma moneda (CLP por defecto).
  if (filters.moneda || filters.min || filters.max) query = query.eq("currency", filters.moneda || "CLP");
  if (filters.min) query = query.gte("price", Number(filters.min));
  if (filters.max) query = query.lte("price", Number(filters.max));

  // "published" alimenta portada, categorías, destacada y comunas; "query" son los resultados filtrados.
  const [{ data, error }, overview] = await Promise.all([
    query,
    supabase.from("properties").select("*").eq("status", "publicada").order("created_at", { ascending: false }),
  ]);
  if (error) throw new Error(error.message);
  if (overview.error) throw new Error(overview.error.message);

  const properties = data as Property[];
  const published = overview.data as Property[];
  const comunas = [...new Set(published.map((p) => p.comuna))].sort((a, b) => a.localeCompare(b, "es"));
  const cover = (p?: Property) => (p?.images[0] ? imageUrl(p.images[0]) : null);
  const categories = Object.fromEntries(
    Object.keys(PROPERTY_TYPES).map((type) => {
      const ofType = published.filter((p) => p.property_type === type);
      return [type, { count: ofType.length, image: cover(ofType.find((p) => p.images.length > 0)) }];
    }),
  ) as Record<PropertyType, { count: number; image: string | null }>;
  const featured = published.find((p) => p.images.length > 0) ?? published[0];
  const heroImage = process.env.NEXT_PUBLIC_HERO_IMAGE || cover(featured);

  return (
    <>
      <Hero image={heroImage} />
      <SearchPanel filters={filters} comunas={comunas} />
      <Categories data={categories} />
      {featured && <Featured property={featured} />}
      <section id="propiedades" className="shell pb-20 lg:pb-28">
        <p className="eyebrow">Catálogo</p>
        <h2 className="heading mt-3 mb-8">Propiedades disponibles</h2>
        <Catalog properties={properties} />
      </section>
      <Closing />
    </>
  );
}
