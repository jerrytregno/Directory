"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import type { RankedLaunch } from "@/lib/launch-board";

function Logo({ src }: { src?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src) return null;
  if (failed)
    return (
      <span
        className="h-10 w-10 shrink-0 rounded-sm border border-line bg-white"
        aria-hidden="true"
      />
    );
  return (
    <img
      src={src}
      alt=""
      width={40}
      height={40}
      className="h-10 w-10 shrink-0 rounded-sm border border-line bg-white object-cover"
      onError={() => setFailed(true)}
    />
  );
}

let hrefTools: { domain: string }[] = [];

function siteHref(domain: string, url: string) {
  const shared = hrefTools.filter((tool) => tool.domain === domain).length > 1;
  if (!shared) return `/tool/${domain}`;
  try {
    const path = new URL(url).pathname.replace(/\/$/, "");
    return `/tool/${domain}${path}`;
  } catch {
    return `/tool/${domain}`;
  }
}

function productHref(tool: { domain: string; url: string; slug?: string }) {
  if (tool.slug) return `/listing/${tool.slug}`;
  return siteHref(tool.domain, tool.url);
}

function SiteLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

function withoutPrice(text: string) {
  return text
    .replace(/\s*,?\s*from\s+\$\d[\d,]*(?:\s*\/\s*\w+)?/gi, "")
    .replace(/\$\d[\d,]*(?:\s*\/\s*\w+)?/gi, "")
    .replace(/\bup to \d+%\s*off\s*/gi, "")
    .replace(/\s*with bottom price\.?/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.,])/g, "$1")
    .trim();
}

function ProductCard({ tool }: { tool: RankedLaunch }) {
  const slogan = withoutPrice(tool.slogan).replace(/\s+/g, " ");
  return (
    <SiteLink
      href={productHref(tool)}
      className="group flex h-full flex-col rounded-md border border-line bg-white p-5 transition hover:border-pine/40"
    >
      <div className="flex items-start gap-3">
        <Logo src={tool.logo} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{tool.name}</p>
          <p className="truncate text-xs text-muted">{tool.domain}</p>
        </div>
      </div>
      {tool.tags.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tool.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-sm bg-sand px-2 py-0.5 text-[11px] font-medium text-muted"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : null}
      <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted">{slogan}</p>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-3 text-xs text-muted">
        <span>Free listing</span>
        <span>{tool.views.toLocaleString()} views</span>
      </div>
      <span className="mt-3 text-sm font-semibold text-pine group-hover:underline">
        View listing
      </span>
    </SiteLink>
  );
}

const filters = [
  { id: "all", label: "All", tags: [] as string[] },
  { id: "ai", label: "AI Tools", tags: ["AI", "AI Agents", "AI Coding"] },
  { id: "marketing", label: "Marketing", tags: ["Marketing"] },
  { id: "seo", label: "SEO & GEO", tags: ["SEO", "GEO"] },
  {
    id: "productivity",
    label: "Productivity",
    tags: ["Helpers", "Workflow automation", "NoCode"],
  },
  {
    id: "dev",
    label: "Developer Tools",
    tags: ["Code", "API", "DevOps", "CLI", "Framework", "Open Source"],
  },
  { id: "design", label: "Design", tags: ["Design", "UI Library"] },
  { id: "automation", label: "Automation", tags: ["Workflow automation"] },
  { id: "analytics", label: "Analytics", tags: ["Analytics", "Monitoring"] },
  { id: "business", label: "Business", tags: ["Sales", "Payments", "Emails"] },
];

const sorts = [
  { id: "newest", label: "Newest" },
  { id: "trending", label: "Trending" },
] as const;

export function DevHuntHome({ launches }: { launches: RankedLaunch[] }) {
  hrefTools = launches;
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState<(typeof sorts)[number]["id"]>("newest");
  const selected = filters.find((item) => item.id === filter) ?? filters[0];
  const matched = launches.filter(
    (tool) =>
      selected.tags.length === 0 ||
      tool.tags.some((tag) => selected.tags.includes(tag)),
  );
  const visible = [...matched].sort((a, b) => {
    if (sort === "trending") return b.views - a.views;
    const aNew = a.slug ? 1 : 0;
    const bNew = b.slug ? 1 : 0;
    return bNew - aNew || a.rank - b.rank;
  });

  return (
    <>
      <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
        <div>
          <h2 className="text-2xl font-semibold text-ink">
            This week’s launches
          </h2>
          <p className="mt-1 text-sm text-muted">
            Filter by category, then open a listing to review the product.
          </p>
        </div>
        <div className="flex rounded-md border border-line bg-white p-0.5">
          {sorts.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSort(item.id)}
              className={`rounded-sm px-3 py-1.5 text-sm font-medium transition ${sort === item.id ? "bg-pine text-white" : "text-muted hover:text-ink"}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex max-w-full flex-wrap gap-2">
        {filters.map((item) => {
          const on = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`rounded-md border px-3 py-1.5 text-sm font-medium transition ${on ? "border-pine bg-pine text-white" : "border-line bg-white text-ink hover:border-pine/40"}`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="mt-6 rounded-md border border-dashed border-line bg-white px-6 py-12 text-center">
          <p className="text-sm text-muted">No tools in this category yet.</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((tool) => (
            <ProductCard key={tool.id} tool={tool} />
          ))}
        </div>
      )}
    </>
  );
}
