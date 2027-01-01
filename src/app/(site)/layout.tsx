import type { Metadata } from "next";
import SiteFrame from "@/components/site/SiteFrame";
import { getPublishedContent } from "@/lib/content/get";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { brand, hero } = await getPublishedContent();
  return { title: { default: brand.name, template: `%s | ${brand.name}` }, description: hero.subtitle };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteFrame content={await getPublishedContent()}>{children}</SiteFrame>;
}
