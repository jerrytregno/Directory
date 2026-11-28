import { alsoLaunching, weekLaunches } from "@/data/devhunt-home";

export type WebsiteResult = {
  name: string;
  slogan: string;
  domain: string;
  url: string;
  logo?: string;
  tags: string[];
  href: string;
};

type Site = Omit<WebsiteResult, "href">;

function productHref(site: Site, pool: Site[]) {
  const shared = pool.filter((item) => item.domain === site.domain).length > 1;
  if (!shared) return `/tool/${site.domain}`;
  try {
    const path = new URL(site.url).pathname.replace(/\/$/, "");
    return `/tool/${site.domain}${path}`;
  } catch {
    return `/tool/${site.domain}`;
  }
}

export function searchWebsites(query: string): WebsiteResult[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  const words = needle.split(/\s+/).filter(Boolean);
  const pool: Site[] = [
    ...weekLaunches.map((item) => ({
      name: item.name,
      slogan: item.slogan,
      domain: item.domain,
      url: item.url,
      logo: item.logo,
      tags: item.tags,
    })),
    ...alsoLaunching.map((item) => ({
      name: item.name,
      slogan: item.slogan,
      domain: item.domain,
      url: item.url,
      tags: [] as string[],
    })),
  ];
  const seen = new Set<string>();
  const matches: WebsiteResult[] = [];
  for (const site of pool) {
    if (seen.has(site.url)) continue;
    const haystack = [site.name, site.slogan, site.domain, ...site.tags].join(" ").toLowerCase();
    const matched = haystack.includes(needle) || words.every((word) => haystack.includes(word));
    if (!matched) continue;
    seen.add(site.url);
    matches.push({ ...site, href: productHref(site, pool) });
  }
  return matches;
}
