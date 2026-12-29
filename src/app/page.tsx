import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { DevHuntHome } from "@/components/DevHuntHome";
import { getSession } from "@/lib/auth";
import { loadLaunchBoard } from "@/lib/launch-board";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  description:
    "This week's developer tools and the websites developers are launching, plus a free directory of AI tools and businesses.",
};

function LaunchProductLink({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="inline-flex h-11 shrink-0 items-center justify-center rounded-md border border-line bg-white px-4 text-sm font-semibold text-ink transition hover:border-pine/40 hover:bg-sand"
    >
      Submit a listing
    </Link>
  );
}

async function LaunchProduct() {
  const session = await getSession();
  return (
    <LaunchProductLink
      href={session?.role === "admin" ? "/admin/submit" : "/submit"}
    />
  );
}

async function HomeListings() {
  const board = await loadLaunchBoard();
  return <DevHuntHome launches={board.launches} />;
}

function BoardFallback() {
  return (
    <div aria-hidden="true">
      <div className="mt-4 h-9" />
      <div className="mt-8 h-8 w-64 rounded-md bg-line" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="h-64 rounded-md border border-line bg-white"
          />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <section className="border-b border-line bg-white">
        <div className="mx-auto grid w-full max-w-6xl items-start gap-8 px-4 pb-4 pt-8 sm:px-6 lg:grid-cols-2 lg:gap-10 lg:pb-5 lg:pt-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Reviewed software directory
            </p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight text-ink sm:text-4xl">
              Find AI tools, SaaS products, and business software.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted">
              Search approved listings, compare products by category, and open the
              vendor site when you are ready to evaluate.
            </p>
            <div className="mt-8 flex w-full flex-col gap-3">
              <form
                action="/search"
                className="flex min-w-0 flex-1 items-center rounded-md border border-line bg-paper focus-within:border-pine focus-within:ring-2 focus-within:ring-pine/15"
              >
                <label className="sr-only" htmlFor="home-search">
                  Search SaaSListingHub
                </label>
                <svg
                  viewBox="0 0 24 24"
                  className="ml-3 h-4 w-4 shrink-0 text-muted"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
                </svg>
                <input
                  id="home-search"
                  name="q"
                  placeholder="Search by product, category, or use case"
                  className="h-11 min-w-0 flex-1 bg-transparent px-3 text-sm text-ink outline-none placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  className="mr-1 inline-flex h-9 shrink-0 items-center justify-center rounded-md bg-pine px-4 text-sm font-semibold text-white hover:bg-pine-dark"
                >
                  Search
                </button>
              </form>
              <Suspense fallback={<LaunchProductLink href="/submit" />}>
                <LaunchProduct />
              </Suspense>
            </div>
          </div>
          <div className="overflow-hidden rounded-md border border-line bg-white shadow-sm">
            <img
              src="/hero-domain-rating.jpg?v=2"
              alt="Ahrefs Domain Rating 71 for saaslistinghub.com"
              width={1024}
              height={483}
              className="h-auto w-full"
            />
          </div>
        </div>
      </section>
      <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
        <Suspense fallback={<BoardFallback />}>
          <HomeListings />
        </Suspense>
      </section>
    </>
  );
}
