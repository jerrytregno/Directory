import type { Metadata } from "next";
import Link from "next/link";
import { GuestCard } from "@/components/guest/GuestCard";
import { ListingGrid } from "@/components/ListingCard";
import { getPublishedGuestPosts } from "@/lib/guest-posts";
import { getCategories, getDirectory } from "@/lib/queries";
import { buttonClass } from "@/lib/styles";
import { searchWebsites } from "@/lib/website-search";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search",
  robots: { index: false, follow: true },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  const needle = query.toLowerCase();
  const [directory, articles, categories] = await Promise.all([
    getDirectory({ q: query, pageSize: 9 }),
    getPublishedGuestPosts(),
    getCategories(),
  ]);
  const articleMatches = query
    ? articles.filter((post) =>
        [post.title, post.shortDescription, post.category, post.tags.join(" ")]
          .join(" ")
          .toLowerCase()
          .includes(needle),
      )
    : [];
  const categoryMatches = query
    ? categories.filter(
        (category) =>
          category.name.toLowerCase().includes(needle) ||
          category.description.toLowerCase().includes(needle),
      )
    : [];
  const websites = query ? searchWebsites(query) : [];
  const empty =
    query &&
    directory.listings.length === 0 &&
    articleMatches.length === 0 &&
    categoryMatches.length === 0 &&
    websites.length === 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-4xl font-semibold tracking-tight">
        Search SaaSListingHub
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
        AI tools, businesses, and articles.
      </p>
      <form
        action="/search"
        className="mt-6 flex max-w-2xl items-center gap-2 rounded-md border border-line bg-white p-1.5 "
      >
        <input
          className="h-11 min-w-0 flex-1 bg-transparent px-3 text-sm text-ink outline-none placeholder:text-slate-400"
          name="q"
          defaultValue={query}
          placeholder="Search AI tools, businesses, and articles"
          aria-label="Search SaaSListingHub"
        />
        <button className={buttonClass} type="submit">
          Search
        </button>
      </form>

      {!query ? (
        <p className="mt-8 text-sm text-muted">
          Type a word to search by name, description, category, or tag.
        </p>
      ) : null}
      {empty ? (
        <div className="mt-8 rounded-md border border-dashed border-line bg-white px-6 py-12 text-center">
          <p className="text-base font-semibold text-ink">
            No matches for “{query}”
          </p>
          <p className="mt-2 text-sm text-muted">
            Try a product name, a category, or a shorter keyword.
          </p>
        </div>
      ) : null}

      {categoryMatches.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-2xl font-semibold">Categories</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {categoryMatches.map((category) => (
              <Link
                key={category.id}
                href={`/category/${category.slug}`}
                className="rounded-md border border-line bg-white px-3 py-1.5 text-sm font-semibold hover:border-pine"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {websites.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-2xl font-semibold">Websites</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {websites.map((site) => (
              <Link
                key={site.url}
                href={site.href}
                className="flex h-full flex-col rounded-md border border-line bg-white p-5 transition hover:border-pine/30"
              >
                <div className="flex items-start gap-3">
                  {site.logo ? (
                    <img
                      src={site.logo}
                      alt=""
                      className="h-12 w-12 shrink-0 rounded-md border border-line bg-white object-cover"
                    />
                  ) : null}
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold text-ink">
                      {site.name}
                    </h3>
                    <p className="mt-0.5 truncate text-sm font-medium text-pine">
                      {site.domain}
                    </p>
                  </div>
                </div>
                {site.tags.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {site.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-mist px-2.5 py-1 text-xs font-medium text-pine"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : null}
                <p className="mt-2 line-clamp-2 text-sm leading-5 text-muted">
                  {site.slogan}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {directory.listings.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-2xl font-semibold">Tools and businesses</h2>
          <div className="mt-4">
            <ListingGrid listings={directory.listings} />
          </div>
        </section>
      ) : null}

      {articleMatches.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-2xl font-semibold">Articles</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {articleMatches.slice(0, 6).map((post) => (
              <GuestCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
