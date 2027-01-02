import type { SearchFilters } from "@/components/Filters";
import HomeView from "@/components/site/HomeView";
import { getPublishedContent } from "@/lib/content/get";
import { parseAmount } from "@/lib/money";
import { convert } from "@/lib/convert";
import { getUf } from "@/lib/uf";
import { createPublicClient } from "@/lib/supabase/public";
import { CURRENCIES, OPERATIONS, PROPERTY_TYPES, type Currency, type Property } from "@/lib/types";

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

/** El rango se compara en la moneda elegida (CLP por defecto), convirtiendo cada precio. */
function filterByPrice(properties: Property[], { min, max, moneda }: SearchFilters, uf: number | null) {
  if (!min && !max) return properties;
  const currency = (moneda || "CLP") as Currency;

  return properties.filter((p) => {
    // Sin valor de la UF no se puede convertir: solo se comparan las de la misma moneda.
    if (!uf && p.currency !== currency) return false;
    const price = convert(p.price, p.currency, currency, uf ?? 1);
    return (!min || price >= Number(min)) && (!max || price <= Number(max));
  });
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
  if (filters.tipo) query = query.contains("property_types", [filters.tipo]);
  if (filters.comuna) query = query.eq("comuna", filters.comuna);
  // "published" alimenta portada, categorías, destacada y comunas; "query" son los resultados filtrados.
  const [{ data, error }, overview, uf] = await Promise.all([
    query,
    supabase.from("properties").select("*").eq("status", "publicada").order("created_at", { ascending: false }),
    getUf(),
  ]);
  if (error) throw new Error(error.message);
  if (overview.error) throw new Error(overview.error.message);

  return (
    <HomeView
      content={await getPublishedContent()}
      published={overview.data as Property[]}
      results={filterByPrice(data as Property[], filters, uf?.value ?? null)}
      uf={uf}
      filters={filters}
    />
  );
}
