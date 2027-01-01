import type { SearchFilters } from "@/components/Filters";
import HomeView from "@/components/site/HomeView";
import { getPublishedContent } from "@/lib/content/get";
import { parseAmount } from "@/lib/money";
import { createPublicClient } from "@/lib/supabase/public";
import { CURRENCIES, OPERATIONS, PROPERTY_TYPES, type Property } from "@/lib/types";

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

  return (
    <HomeView
      content={await getPublishedContent()}
      published={overview.data as Property[]}
      results={data as Property[]}
      filters={filters}
    />
  );
}
