import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { DevHuntHome } from "@/components/DevHuntHome";
import { LiveBanner } from "@/components/LiveBanner";
import { LiveBannerBar } from "@/components/LiveBannerBar";
import { TOOLS_BASE } from "@/lib/live-banner";
import { getSession } from "@/lib/auth";
import { loadLaunchBoard } from "@/lib/launch-board";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  description: "This week's developer tools and the websites developers are launching, plus a free directory of AI tools and businesses.",
};

function LaunchProductLink({ href }: { href: string }) {
  return (
    <Link href={href} className="inline-flex h-16 shrink-0 items-center justify-center rounded-2xl bg-pine px-6 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(99,91,255,0.35)] transition hover:-translate-y-0.5 hover:bg-pine-dark">
      Launch product
    </Link>
  );
}

async function LaunchProduct() {
  const session = await getSession();
  return <LaunchProductLink href={session?.role === "admin" ? "/admin/submit" : "/submit"} />;
}

async function HomeListings() {
  const board = await loadLaunchBoard();
  return <DevHuntHome launches={board.launches} />;
}

function BoardFallback() {
  return (
    <div aria-hidden="true">
      <div className="mt-8 h-9" />
      <div className="mt-8 h-8 w-64 rounded-lg bg-line" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="h-64 rounded-2xl border border-line bg-white" />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <section className="relative w-full overflow-hidden px-4 pb-8 pt-16 sm:px-8 lg:px-10 lg:pt-20">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,_#eef2ff_0%,_transparent_70%)]" />
        <div className="relative mx-auto w-full">
          <h1 className="mx-auto max-w-3xl text-balance text-center text-[1.7rem] font-extrabold leading-[1.15] tracking-[-0.045em] text-ink sm:text-4xl lg:max-w-none lg:whitespace-nowrap lg:text-[clamp(1.7rem,2.7vw,3rem)] lg:leading-none">
            Discover the Tools That <span className="text-pine">Move Your Business Forward.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-center text-lg leading-8 text-muted">
            Explore AI tools, SaaS products, software and resources designed to help you work smarter and grow faster.
          </p>
          <div className="mx-auto mt-8 flex w-full max-w-4xl flex-col gap-3 sm:flex-row sm:items-center">
          <form action="/search" className="flex min-w-0 flex-1 flex-col gap-2 rounded-2xl border border-line bg-white p-2 text-left shadow-[0_18px_40px_rgba(17,24,39,0.06)] focus-within:border-pine focus-within:ring-4 focus-within:ring-pine/10 sm:flex-row sm:items-center">
            <label className="sr-only" htmlFor="home-search">
              Search SaaSListingHub
            </label>
            <div className="flex min-w-0 flex-1 items-center">
              <svg viewBox="0 0 24 24" className="ml-3 h-5 w-5 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                id="home-search"
                name="q"
                placeholder="Search AI tools, SaaS, and software"
                className="h-12 min-w-0 flex-1 bg-transparent px-3 text-base text-ink outline-none placeholder:text-slate-400"
              />
            </div>
            <button type="submit" className="inline-flex h-12 w-full shrink-0 items-center justify-center rounded-xl bg-mist px-5 text-sm font-semibold text-pine transition hover:bg-pine hover:text-white sm:w-auto">
              Search
            </button>
          </form>
          <Suspense fallback={<LaunchProductLink href="/submit" />}>
            <LaunchProduct />
          </Suspense>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="text-muted">Try</span>
            {["AI", "Marketing", "SEO", "Open Source", "Design"].map((term) => (
              <a key={term} href={`/search?q=${encodeURIComponent(term)}`} className="rounded-full bg-mist px-3 py-1 font-medium text-pine transition hover:bg-pine hover:text-white">
                {term}
              </a>
            ))}
          </div>
          <div className="mt-6">
            <Suspense fallback={<LiveBannerBar tools={TOOLS_BASE} />}>
              <LiveBanner />
            </Suspense>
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
