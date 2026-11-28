"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { devCategories } from "@/data/devhunt-home";
import type { RankedLaunch } from "@/lib/launch-board";

function Logo({ src }: { src?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;
  return <img src={src} alt="" className="h-11 w-11 shrink-0 rounded-xl border border-line bg-white object-cover" onError={() => setFailed(true)} />;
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

function SiteLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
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
  const slogan = withoutPrice(tool.slogan);
  return (
    <SiteLink href={productHref(tool)} className="group flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-pine/30 hover:shadow-[0_16px_40px_rgba(99,91,255,0.12)]">
      <div className="flex items-start gap-3">
        <Logo src={tool.logo} />
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-ink">{tool.name}</p>
          <p className="mt-0.5 truncate text-sm text-pine">{tool.domain}</p>
        </div>
      </div>
      {slogan ? <p className="mt-4 line-clamp-2 flex-1 text-sm leading-6 text-muted">{slogan}</p> : null}
      {tool.tags.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {tool.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="rounded-full bg-mist px-2.5 py-1 text-xs font-medium text-pine">
              {tag}
            </span>
          ))}
        </div>
      ) : null}
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4 text-xs text-muted">
        <span>Free</span>
        <span>{tool.views.toLocaleString()} impressions</span>
      </div>
      <span className="mt-4 inline-flex h-9 items-center justify-center rounded-xl bg-mist text-sm font-semibold text-pine transition group-hover:bg-pine group-hover:text-white">
        View product
      </span>
    </SiteLink>
  );
}

const stats = [
  { label: "Total impressions", value: "184.6K", note: "+286 today" },
  { label: "Domain rating", value: "70", note: "Ahrefs" },
  { label: "Tools launched", value: "263", note: "+9 this week" },
];

const filters = [
  { id: "all", label: "All", tags: [] as string[] },
  { id: "ai", label: "AI Tools", tags: ["AI", "AI Agents", "AI Coding"] },
  { id: "marketing", label: "Marketing", tags: ["Marketing"] },
  { id: "seo", label: "SEO & GEO", tags: ["SEO", "GEO"] },
  { id: "productivity", label: "Productivity", tags: ["Helpers", "Workflow automation", "NoCode"] },
  { id: "dev", label: "Developer Tools", tags: ["Code", "API", "DevOps", "CLI", "Framework", "Open Source"] },
  { id: "design", label: "Design", tags: ["Design", "UI Library"] },
  { id: "automation", label: "Automation", tags: ["Workflow automation"] },
  { id: "analytics", label: "Analytics", tags: ["Analytics", "Monitoring"] },
  { id: "business", label: "Business", tags: ["Sales", "Payments", "Emails"] },
];

const sorts = [
  { id: "featured", label: "Featured" },
  { id: "newest", label: "Newest" },
  { id: "trending", label: "Trending" },
] as const;

export function DevHuntHome({ launches }: { launches: RankedLaunch[] }) {
  hrefTools = launches;
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState<(typeof sorts)[number]["id"]>("newest");
  const selected = filters.find((item) => item.id === filter) ?? filters[0];
  const matched = launches.filter((tool) => selected.tags.length === 0 || tool.tags.some((tag) => selected.tags.includes(tag)));
  const visible = [...matched].sort((a, b) => {
    if (sort === "trending") return b.views - a.views;
    if (sort === "featured") return a.rank - b.rank;
    const aNew = a.slug ? 1 : 0;
    const bNew = b.slug ? 1 : 0;
    return bNew - aNew || a.rank - b.rank;
  });

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-line bg-white px-5 py-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(15,23,42,0.06)]">
            <dt className="text-sm font-medium text-muted">{stat.label}</dt>
            <dd className="mt-2 text-3xl font-extrabold tracking-tight text-ink">{stat.value}</dd>
            <p className="mt-1 text-xs font-medium text-pine">{stat.note}</p>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex gap-2 overflow-x-auto pb-1">
        {filters.map((item) => {
          const on = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${on ? "border-pine bg-pine text-white" : "border-line bg-white text-ink hover:border-pine/40 hover:text-pine"}`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-ink">This week’s launches</h2>
        </div>
        <div className="flex rounded-xl border border-line bg-white p-1">
          {sorts.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSort(item.id)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${sort === item.id ? "bg-mist text-pine" : "text-muted hover:text-ink"}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center">
          <p className="text-sm text-muted">No tools in this category yet.</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((tool) => (
            <ProductCard key={tool.id} tool={tool} />
          ))}
        </div>
      )}

      <div className="mt-12">
        <h3 className="text-xl font-extrabold tracking-tight text-ink">Browse by category</h3>
        <ul className="mt-4 flex flex-wrap gap-2">
          {devCategories.map((category) => (
            <li key={category.name}>
              <Link href={`/search?q=${encodeURIComponent(category.name)}`} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-sm font-medium text-ink transition hover:border-pine/40 hover:text-pine">
                {category.name}
                <span className="text-xs text-muted">{category.count.toLocaleString()}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
