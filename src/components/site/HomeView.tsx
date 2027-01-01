import type { SearchFilters } from "@/components/Filters";
import BlockView from "@/components/site/Blocks";
import Hero from "@/components/site/Hero";
import SearchPanel from "@/components/site/SearchPanel";
import { siteImage } from "@/lib/content/images";
import type { SiteContent } from "@/lib/content/schema";
import { formatPrice, imageUrl } from "@/lib/format";
import type { Uf } from "@/lib/uf";
import type { Property } from "@/lib/types";

type Props = { content: SiteContent; published: Property[]; results: Property[]; filters: SearchFilters; uf: Uf | null };

/** La portada completa. La usan el sitio público y la vista previa del editor. */
export default function HomeView({ content, published, results, filters, uf }: Props) {
  const comunas = [...new Set(published.map((p) => p.comuna))].sort((a, b) => a.localeCompare(b, "es"));
  const cover = published.find((p) => p.images.length > 0)?.images[0];
  const heroImage = content.hero.image ? siteImage(content.hero.image) : cover ? imageUrl(cover) : null;

  return (
    <>
      <Hero hero={content.hero} name={content.brand.name} image={heroImage} video={siteImage(content.hero.video)} />
      <SearchPanel filters={filters} comunas={comunas} />
      {content.blocks
        .filter((block) => block.visible)
        .map((block) => (
          <BlockView key={block.id} block={block} published={published} results={results} phone={content.contact.whatsapp} uf={uf?.value ?? null} />
        ))}
      {uf && (
        <p className="shell py-4 text-xs text-muted">
          Valores convertidos referenciales con UF de {formatPrice(uf.value, "CLP")}
          {uf.date ? ` del ${uf.date.split("-").reverse().join("-")} (mindicador.cl)` : ""}.
        </p>
      )}
    </>
  );
}
