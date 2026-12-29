import Link from "next/link";
import { ListingLogo } from "@/components/ListingLogo";
import type { ListingCardData } from "@/lib/queries";
import { domainFromUrl } from "@/lib/utils";

export function ListingCard({ listing }: { listing: ListingCardData }) {
  const domain = domainFromUrl(listing.websiteUrl);
  return (
    <article className="flex h-full flex-col rounded-md border border-line bg-white p-5 transition hover:border-pine/40">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <ListingLogo name={listing.name} logoUrl={listing.logoUrl} />
          <div className="min-w-0">
            <h3 className="truncate font-sans text-sm font-semibold text-ink">
              <Link
                href={`/listing/${listing.slug}`}
                className="hover:text-pine"
              >
                {listing.name}
              </Link>
            </h3>
            <p className="mt-0.5 truncate text-xs text-muted">
              {[
                listing.category.name,
                listing.verified ? "Verified" : "",
                listing.ratingCount > 0
                  ? `${listing.ratingAverage} (${listing.ratingCount})`
                  : "",
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-sm bg-sand px-2 py-0.5 text-[11px] font-semibold text-muted">
          Free
        </span>
      </div>
      <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted">
        {(listing.tagline || listing.shortDescription).replace(/\s+/g, " ")}
      </p>
      <Link
        href={`/listing/${listing.slug}`}
        className="mt-auto pt-4 truncate text-xs font-medium text-pine hover:underline"
      >
        {domain}
      </Link>
    </article>
  );
}

export function ListingGrid({ listings }: { listings: ListingCardData[] }) {
  if (listings.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-line bg-white px-6 py-12 text-sm text-muted">
        No listings yet.
      </p>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </div>
  );
}
