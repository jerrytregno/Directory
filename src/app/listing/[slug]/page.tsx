import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  BookmarkButton,
  ShareButton,
  TrackView,
} from "@/components/ListingActions";
import { ListingGrid } from "@/components/ListingCard";
import { Notice } from "@/components/Notice";
import { ProductProfile } from "@/components/ProductProfile";
import { getSession } from "@/lib/auth";
import { isBookmarked } from "@/lib/community";
import { getListingBySlug, getRelatedListings } from "@/lib/queries";
import { tryUserFirestore } from "@/lib/request-db";
import { getLiveLaunch } from "@/lib/live-launches";
import { scrapeProfileDetails } from "@/lib/scrape-site";
import { formatDate } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing || listing.status !== "approved") {
    return { title: "Listing", robots: { index: false, follow: false } };
  }
  return {
    title: listing.name,
    description: listing.shortDescription,
    alternates: { canonical: `/listing/${listing.slug}` },
  };
}

export default async function ListingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [listing, session] = await Promise.all([
    getListingBySlug(slug),
    getSession(),
  ]);
  if (!listing) {
    const live = getLiveLaunch(slug);
    if (!live) notFound();
    const scraped = await scrapeProfileDetails(live.url).catch(() => null);
    return (
      <ProductProfile
        name={live.name}
        websiteUrl={live.url}
        introduction={live.slogan}
        addedOn={formatDate(live.createdAt)}
        tags={live.tags}
        description={scraped?.description || live.slogan}
        products={scraped?.products}
        features={scraped?.features}
        pricing={live.pricing}
      />
    );
  }

  const canView =
    listing.status === "approved" ||
    listing.status === "pending" ||
    session?.role === "admin" ||
    session?.id === listing.userId;
  if (!canView) notFound();

  const related = await getRelatedListings(listing.categoryId, listing.id);
  const saved = session
    ? ((await tryUserFirestore((db) =>
        isBookmarked(db, session.id, listing.id),
      )) ?? false)
    : false;
  const tags = listing.tags
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
  const ownsListing = session?.id === listing.userId;
  const pricing = ["Free", listing.pricingDetails].filter(Boolean).join("\n");
  const introduction = listing.tagline || listing.shortDescription;
  let description = [
    listing.tagline ? listing.shortDescription : "",
    listing.fullDescription,
  ]
    .filter(Boolean)
    .join("\n\n");
  let products = listing.products;
  let features = listing.features;
  const collected = Boolean(
    description || products || features || listing.benefits,
  );
  if (!collected) {
    const scraped = await scrapeProfileDetails(listing.websiteUrl).catch(
      () => null,
    );
    description = scraped?.description || introduction;
    products = scraped?.products || "";
    features = scraped?.features || "";
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: listing.name,
    description: listing.shortDescription,
    url: listing.websiteUrl,
    ...(listing.category.name
      ? { applicationCategory: listing.category.name }
      : {}),
  };

  return (
    <>
      {listing.status === "approved" ? <TrackView slug={listing.slug} /> : null}
      {listing.status === "approved" ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}
      <ProductProfile
        name={listing.name}
        websiteUrl={listing.websiteUrl}
        introduction={introduction}
        category={
          listing.category.name
            ? {
                name: listing.category.name,
                href: `/category/${listing.category.slug}`,
              }
            : undefined
        }
        addedOn={formatDate(listing.createdAt)}
        tags={[
          ...tags,
          listing.businessType,
          listing.industry,
          listing.region,
        ].filter(Boolean)}
        previewUrl={listing.gallery[0]}
        description={description}
        products={products}
        features={features}
        benefits={listing.benefits}
        pricing={pricing}
        updateHref={ownsListing ? `/profile/${listing.id}/edit` : undefined}
        actions={
          listing.status === "approved" ? (
            <>
              <BookmarkButton
                listingId={listing.id}
                slug={listing.slug}
                saved={saved}
              />
              <ShareButton slug={listing.slug} name={listing.name} />
            </>
          ) : null
        }
        notice={
          listing.status === "rejected" ? (
            <Notice tone="info">
              This listing is rejected and is not visible to the public.
              {listing.rejectionNote ? ` Note: ${listing.rejectionNote}` : ""}
            </Notice>
          ) : null
        }
      />
      {related.length > 0 ? (
        <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
          <h2 className="text-2xl font-semibold tracking-tight">
            Related businesses
          </h2>
          <div className="mt-6">
            <ListingGrid listings={related} />
          </div>
        </section>
      ) : null}
    </>
  );
}
