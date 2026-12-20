import { lookup } from "dns/promises";
import { isIP } from "net";
import { describeKnownWebsite } from "@/lib/gemini";
import { websiteLogoUrl } from "@/lib/utils";

export type ScrapedSite = {
  name: string;
  websiteUrl: string;
  slogan: string;
  description: string;
  githubUrl: string;
  demoVideoUrl: string;
  twitterUrl: string;
  linkedinUrl: string;
  contactEmail: string;
  logoUrl: string;
  categoryHint: string;
  businessType: string;
  industry: string;
  region: string;
  products: string;
  headings: string;
  sourceText: string;
};

const BLOCKED_HOSTS = new Set(["localhost", "metadata.google.internal", "metadata.internal"]);

function decode(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, " ")
    .trim();
}

function cleanUrl(value: string) {
  const url = new URL(value.trim());
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Enter a website URL starting with http:// or https://.");
  if (url.username || url.password) throw new Error("That website URL is not allowed.");
  const host = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (BLOCKED_HOSTS.has(host) || host.endsWith(".local") || host.endsWith(".localhost")) {
    throw new Error("That website URL is not allowed.");
  }
  url.hash = "";
  return url;
}

function blockedAddress(address: string) {
  const ip = address.toLowerCase().replace(/^\[|\]$/g, "");
  const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return blockedAddress(mapped[1]);
  if (ip.includes(":")) {
    return ip === "::" || ip === "::1" || ip.startsWith("fe80:") || ip.startsWith("fc") || ip.startsWith("fd");
  }
  const parts = ip.split(".").map((part) => Number(part));
  if (parts.length !== 4 || parts.some((part) => Number.isNaN(part) || part < 0 || part > 255)) return true;
  const [a, b] = parts;
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
}

async function assertPublic(url: URL) {
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host)) {
    if (blockedAddress(host)) throw new Error("That website URL is not allowed.");
    return;
  }
  const records = await lookup(host, { all: true, verbatim: true });
  if (records.length === 0 || records.some((record) => blockedAddress(record.address))) {
    throw new Error("That website URL is not allowed.");
  }
}

const BROWSER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const CHALLENGE = /attention required|just a moment|verify you are human|verifying your browser|verifying connection|cf-browser-verification|enable javascript and cookies/i;

class PageBlocked extends Error {
  constructor() {
    super("The website did not return a page.");
    this.name = "PageBlocked";
  }
}

function sniffImage(bytes: Uint8Array) {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 6 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) return "image/gif";
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return "";
}

async function readPublic(url: URL, accept: string, userAgent = BROWSER_AGENT) {
  let current = url;
  for (let hop = 0; hop < 4; hop += 1) {
    await assertPublic(current);
    const response = await fetch(current, {
      redirect: "manual",
      headers: {
        Accept: accept,
        "Accept-Language": "en-US,en;q=0.9",
        "User-Agent": userAgent,
      },
      signal: AbortSignal.timeout(12000),
      cache: "no-store",
    });
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) throw new PageBlocked();
      current = cleanUrl(new URL(location, current).toString());
      continue;
    }
    if (response.status === 401 || response.status === 403 || response.status === 429 || response.status === 503) throw new PageBlocked();
    if (!response.ok) throw new Error("The website did not return a page.");
    return { response, url: current };
  }
  throw new Error("The website redirected too many times.");
}

function meta(html: string, key: string) {
  const patterns = [
    new RegExp(`<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["']`, "i"),
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["']`, "i"),
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return decode(match[1]);
  }
  return "";
}

function absolute(value: string, base: URL) {
  if (!value) return "";
  try {
    return cleanUrl(new URL(value, base).toString()).toString();
  } catch {
    return "";
  }
}

function firstMatch(html: string, pattern: RegExp) {
  const match = html.match(pattern);
  return match?.[1] ? decode(match[1]) : "";
}

function hostKey(url: URL) {
  return url.hostname.replace(/^www\./, "").toLowerCase();
}

function pageText(html: string) {
  return decode(
    html
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  ).slice(0, 12000);
}

function headings(html: string) {
  return [...html.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi)]
    .map((match) => decode(match[1].replace(/<[^>]+>/g, " ")))
    .filter((item, index, all) => item.length > 2 && item.length < 90 && all.indexOf(item) === index)
    .slice(0, 24);
}

function stringField(value: unknown) {
  return typeof value === "string" ? decode(value).slice(0, 200) : "";
}

function regionFrom(record: Record<string, unknown>) {
  const address = record.address;
  if (address && typeof address === "object" && !Array.isArray(address)) {
    const place = address as Record<string, unknown>;
    const parts = [place.addressLocality, place.addressRegion, place.addressCountry].map(stringField).filter(Boolean);
    if (parts.length) return parts.join(", ");
  }
  const area = record.areaServed;
  if (typeof area === "string") return stringField(area);
  if (Array.isArray(area)) {
    const names = area.map((item) => (typeof item === "string" ? stringField(item) : stringField((item as { name?: unknown })?.name))).filter(Boolean);
    if (names.length) return names.slice(0, 4).join(", ");
  }
  if (area && typeof area === "object") return stringField((area as { name?: unknown }).name);
  return "";
}

function collectFacts(html: string) {
  const products: string[] = [];
  let region = "";
  let businessType = "";
  const blocks = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  const visit = (node: unknown) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach(visit);
      return;
    }
    const record = node as Record<string, unknown>;
    if (record["@graph"]) visit(record["@graph"]);
    const type = Array.isArray(record["@type"]) ? record["@type"].join(" ") : stringField(record["@type"]);
    if (!region) region = regionFrom(record);
    if (!businessType && /LocalBusiness|Corporation|Store|ProfessionalService/i.test(type)) {
      businessType = stringField(record["@type"]).replace(/([a-z])([A-Z])/g, "$1 $2").slice(0, 40);
    }
    if (/Product|Service|Offer/i.test(type)) {
      const name = stringField(record.name);
      if (name && !products.includes(name)) products.push(name);
    }
    const catalog = record.hasOfferCatalog;
    if (catalog && typeof catalog === "object") visit(catalog);
    if (record.itemListElement) visit(record.itemListElement);
  };
  for (const block of blocks) {
    try {
      visit(JSON.parse(block[1]));
    } catch {
      continue;
    }
  }
  return { region: region.slice(0, 80), products: products.slice(0, 12).join("\n"), businessType };
}

function relatedPages(html: string, base: URL) {
  const pages: string[] = [];
  const home = hostKey(base);
  for (const match of html.matchAll(/href=["']([^"'#]+)["']/gi)) {
    const abs = absolute(match[1], base);
    if (!abs) continue;
    let url: URL;
    try {
      url = new URL(abs);
    } catch {
      continue;
    }
    if (hostKey(url) !== home) continue;
    if (url.pathname === "/" || url.pathname === base.pathname) continue;
    if (!/about|product|pricing|company|contact|solution|service|feature|platform/i.test(url.pathname)) continue;
    const next = url.toString();
    if (pages.includes(next)) continue;
    pages.push(next);
    if (pages.length === 3) break;
  }
  return pages;
}

function siteIcon(html: string) {
  const icons = [...html.matchAll(/<link\b[^>]*>/gi)]
    .map((match) => {
      const tag = match[0];
      const rel = (tag.match(/\brel=["']([^"']+)["']/i)?.[1] || "").toLowerCase();
      const href = tag.match(/\bhref=["']([^"']+)["']/i)?.[1] || "";
      if (!href) return null;
      const score = rel.includes("apple-touch-icon") ? 3 : rel === "icon" || rel.includes("shortcut icon") ? 2 : rel.includes("icon") ? 1 : 0;
      if (!score) return null;
      const size = Number(tag.match(/\bsizes=["'](\d+)/i)?.[1] || 0);
      return { href, score, size };
    })
    .filter((icon): icon is { href: string; score: number; size: number } => Boolean(icon))
    .sort((a, b) => b.score - a.score || b.size - a.size);
  return icons[0]?.href || "";
}

function plainMarkdown(value: string) {
  return decode(
    value
      .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/[#*_>`]/g, " "),
  );
}

function readableLines(markdown: string) {
  return markdown
    .split(/\n+/)
    .map((line) => plainMarkdown(line))
    .filter((line) => line.length > 1);
}

function readableName(page: URL) {
  const brand = page.hostname.replace(/^www\./, "").split(".")[0] || page.hostname;
  return brand
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .slice(0, 80);
}

function draftFromAddress(page: URL, known?: { name: string; shortDescription: string; description: string } | null): ScrapedSite {
  const name = (known?.name || readableName(page)).slice(0, 80);
  const slogan = (known?.shortDescription || "").slice(0, 180);
  const description = (known?.description || slogan).slice(0, 5000);
  return {
    name,
    websiteUrl: page.toString(),
    slogan,
    description,
    githubUrl: "",
    demoVideoUrl: "",
    twitterUrl: "",
    linkedinUrl: "",
    contactEmail: "",
    logoUrl: websiteLogoUrl(page.toString()) || "",
    categoryHint: "",
    businessType: "",
    industry: "",
    region: "",
    products: "",
    headings: "",
    sourceText: [name, slogan, description].filter(Boolean).join("\n\n").slice(0, 14000),
  };
}

async function scrapeFromReader(page: URL): Promise<ScrapedSite | null> {
  await assertPublic(page);
  const response = await fetch(`https://r.jina.ai/${page.toString()}`, {
    headers: { Accept: "text/plain", "User-Agent": BROWSER_AGENT, "X-Timeout": "20" },
    signal: AbortSignal.timeout(28000),
    cache: "no-store",
  });
  if (!response.ok) return null;
  const text = await response.text();
  const title = (text.match(/^Title:\s*(.+)$/m)?.[1] || "").replace(/\s+/g, " ").trim();
  const markdown = (text.includes("Markdown Content:") ? text.split("Markdown Content:").slice(1).join("Markdown Content:") : text).trim();
  if (CHALLENGE.test(`${title}\n${markdown.slice(0, 1500)}`) || markdown.length < 80) return null;

  const lines = readableLines(markdown);
  const headingList = [...markdown.matchAll(/^#{1,3}\s+(.+)$/gm)]
    .map((match) => plainMarkdown(match[1]))
    .filter((item, index, all) => item.length > 2 && item.length < 90 && all.indexOf(item) === index)
    .slice(0, 24);
  const paragraph = lines.find((line) => line.length >= 40) || title;
  const name = (title.replace(/\s+[|–—-]\s+.*$/, "") || page.hostname.replace(/^www\./, "")).slice(0, 80);
  const links = [...markdown.matchAll(/https?:\/\/[^\s)]+/g)].map((match) => match[0]);
  const contactEmail = (markdown.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || "").slice(0, 120);

  return {
    name,
    websiteUrl: page.toString(),
    slogan: paragraph.slice(0, 180),
    description: lines.filter((line) => line.length >= 40).slice(0, 4).join("\n\n").slice(0, 5000) || paragraph,
    githubUrl: links.find((link) => /github\.com\//i.test(link)) || "",
    demoVideoUrl: links.find((link) => /youtube\.com\/watch|youtu\.be\/|vimeo\.com\/\d+/i.test(link)) || "",
    twitterUrl: links.find((link) => /(?:twitter\.com|x\.com)\//i.test(link)) || "",
    linkedinUrl: links.find((link) => /linkedin\.com\//i.test(link)) || "",
    contactEmail,
    logoUrl: "",
    categoryHint: "",
    businessType: "",
    industry: "",
    region: "",
    products: "",
    headings: headingList.join("\n"),
    sourceText: [`Section headings:\n${headingList.join("\n")}`, markdown].filter(Boolean).join("\n\n").slice(0, 14000),
  };
}

export async function scrapeWebsite(raw: string): Promise<ScrapedSite> {
  const start = cleanUrl(raw);
  try {
    return await scrapeHtml(start);
  } catch (error) {
    if (error instanceof Error && /not allowed|valid website URL|redirected too many times/i.test(error.message)) throw error;
  }
  const read = await scrapeFromReader(start).catch(() => null);
  if (read) return read;
  const known = await describeKnownWebsite(start.toString()).catch(() => null);
  return draftFromAddress(start, known);
}

async function scrapeHtml(start: URL): Promise<ScrapedSite> {
  const { response, url } = await readPublic(start, "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8");
  const type = response.headers.get("content-type") || "";
  if (!type.includes("html") && !type.includes("xml")) throw new Error("That address did not return a web page.");
  const html = (await response.text()).slice(0, 1_500_000);
  const title = meta(html, "og:title") || firstMatch(html, /<title[^>]*>([^<]+)<\/title>/i);
  if (CHALLENGE.test(`${title}\n${html.slice(0, 1500)}`)) throw new PageBlocked();
  const description = meta(html, "og:description") || meta(html, "description");
  const paragraph = firstMatch(html, /<p[^>]*>([^<]{40,500})<\/p>/i);
  const name = title.replace(/\s+[|–—-]\s+.*$/, "").slice(0, 80);
  const sloganSource = description || paragraph || name;
  const slogan = sloganSource.slice(0, 180);
  const longDescription = [description, paragraph].filter(Boolean).join("\n\n").slice(0, 5000);
  const github = absolute(firstMatch(html, /href=["'](https?:\/\/github\.com\/[^"'#?\s]+)["']/i), url);
  const video = absolute(
    firstMatch(html, /href=["'](https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=[^"'#\s]+|youtu\.be\/[^"'#\s]+|vimeo\.com\/\d+[^"'#\s]*))["']/i),
    url,
  );
  const twitter = absolute(firstMatch(html, /href=["'](https?:\/\/(?:www\.)?(?:twitter\.com|x\.com)\/[^"'#?\s]+)["']/i), url);
  const linkedin = absolute(firstMatch(html, /href=["'](https?:\/\/(?:www\.)?linkedin\.com\/[^"'#?\s]+)["']/i), url);
  const contactEmail = firstMatch(html, /href=["']mailto:([^"'?\s]+)["']/i).slice(0, 120);
  const icon = siteIcon(html);
  const logo = icon ? absolute(icon, url) : "";
  const facts = collectFacts(html);
  const extra = await Promise.all(
    relatedPages(html, url).map(async (page) => {
      try {
        const next = await readPublic(new URL(page), "text/html,application/xhtml+xml");
        const body = (await next.response.text()).slice(0, 400_000);
        const more = collectFacts(body);
        return { text: pageText(body), facts: more };
      } catch {
        return null;
      }
    }),
  );
  const regions = [facts.region, ...extra.map((item) => item?.facts.region || "")].filter(Boolean);
  const products = [...facts.products.split("\n"), ...extra.flatMap((item) => (item?.facts.products || "").split("\n"))]
    .map((item) => item.trim())
    .filter((item, index, all) => item && all.indexOf(item) === index)
    .slice(0, 12);
  const sourceText = [`Section headings:\n${headings(html).join("\n")}`, pageText(html), ...extra.map((item) => item?.text || "")]
    .filter(Boolean)
    .join("\n\n")
    .slice(0, 14000);

  if (name.length < 2 && slogan.length < 12 && sourceText.length < 40) {
    throw new Error("That page did not include a name or description to use.");
  }

  return {
    name,
    websiteUrl: url.toString(),
    slogan,
    description: longDescription || slogan,
    githubUrl: github,
    demoVideoUrl: video,
    twitterUrl: twitter,
    linkedinUrl: linkedin,
    contactEmail,
    logoUrl: logo,
    categoryHint: meta(html, "keywords").slice(0, 200),
    businessType: facts.businessType,
    industry: "",
    region: regions[0] || "",
    products: products.join("\n"),
    headings: headings(html).join("\n"),
    sourceText,
  };
}

export type ScrapedProfile = {
  description: string;
  products: string;
  features: string;
};

const profileCache = new Map<string, ScrapedProfile>();
const SKIP_HEADING = /^(home|menu|login|log in|sign in|sign up|signup|get started|contact|about|blog|news|pricing|features|products|resources|company|careers|privacy|terms)$/i;

export async function scrapeProfileDetails(raw: string): Promise<ScrapedProfile> {
  const key = raw.trim().toLowerCase();
  const cached = profileCache.get(key);
  if (cached) return cached;
  const site = await scrapeWebsite(raw);
  const features = site.headings
    .split("\n")
    .map((item) => item.trim())
    .filter((item) => item.length > 3 && !SKIP_HEADING.test(item));
  const profile = {
    description: site.description || site.slogan,
    products: site.products,
    features: features.join("\n"),
  };
  profileCache.set(key, profile);
  return profile;
}

const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

export async function downloadPublicImage(raw: string): Promise<{ bytes: Uint8Array; type: string } | { error: string }> {
  let url: URL;
  try {
    url = cleanUrl(raw);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "That logo address is not a valid URL." };
  }
  try {
    const { response } = await readPublic(url, "image/png,image/jpeg,image/webp,image/gif,image/*,*/*", BROWSER_AGENT);
    const bytes = new Uint8Array(await response.arrayBuffer());
    const headerType = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    const type = LOGO_TYPES.includes(headerType) ? headerType : sniffImage(bytes);
    if (!type) {
      const shown = headerType || "an unsupported file";
      return { error: `The logo from the website is ${shown}, which is not supported. Upload a PNG, JPG, WEBP, or GIF up to 2MB.` };
    }
    if (bytes.byteLength === 0) return { error: "The logo file from the website was empty." };
    if (bytes.byteLength > 2 * 1024 * 1024) return { error: "The logo from the website is larger than 2MB. Upload a smaller PNG, JPG, WEBP, or GIF." };
    return { bytes, type };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "The logo could not be downloaded from the website." };
  }
}

export async function findWebsiteLogo(raw: string): Promise<{ logoUrl: string } | { error: string }> {
  let page: URL;
  try {
    page = cleanUrl(raw);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Enter a valid website URL starting with http:// or https://." };
  }

  const candidates: string[] = [];
  let pageError = "";
  try {
    const { response, url } = await readPublic(page, "text/html,application/xhtml+xml", BROWSER_AGENT);
    const type = response.headers.get("content-type") || "";
    if (type.includes("html") || type.includes("xml")) {
      const html = (await response.text()).slice(0, 250_000);
      for (const item of [meta(html, "og:image"), siteIcon(html)]) {
        const abs = item ? absolute(item, url) : "";
        if (abs && !candidates.includes(abs)) candidates.push(abs);
      }
    } else {
      pageError = "That address did not return a web page.";
    }
  } catch (error) {
    pageError = error instanceof Error ? error.message : "The website did not return a page.";
  }

  const favicon = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(page.hostname)}&sz=128`;
  if (!candidates.includes(favicon)) candidates.push(favicon);

  let lastError = pageError || "No logo was found at that website.";
  for (const candidate of candidates) {
    const image = await downloadPublicImage(candidate);
    if (!("error" in image)) return { logoUrl: candidate };
    lastError = image.error;
  }
  return { error: lastError };
}
