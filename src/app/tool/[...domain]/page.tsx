import { notFound, redirect } from "next/navigation";
import { ProductProfile } from "@/components/ProductProfile";
import { getListingSlugByDomain } from "@/lib/queries";
import { scrapeProfileDetails } from "@/lib/scrape-site";
import { findToolProfile } from "@/lib/tool-sites";

export default async function ToolPage({
  params,
}: {
  params: Promise<{ domain: string[] }>;
}) {
  const { domain } = await params;
  if (domain.length === 1) {
    const slug = await getListingSlugByDomain(domain[0]).catch(() => null);
    if (slug) redirect(`/listing/${slug}`);
  }

  const tool = findToolProfile(domain);
  if (!tool) notFound();
  const category = tool.tags?.[0];
  const scraped = await scrapeProfileDetails(tool.url).catch(() => null);

  return (
    <ProductProfile
      name={tool.name}
      websiteUrl={tool.url}
      introduction={tool.slogan}
      category={
        category
          ? {
              name: category,
              href: `/search?q=${encodeURIComponent(category)}`,
            }
          : undefined
      }
      tags={tool.tags ?? []}
      description={scraped?.description || tool.slogan}
      products={scraped?.products}
      features={scraped?.features}
      pricing="Free"
    />
  );
}
