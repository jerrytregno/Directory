import { mkdirSync, readFileSync, writeFileSync } from "fs";
import path from "path";

export type LiveLaunch = {
  slug: string;
  name: string;
  slogan: string;
  logo: string;
  url: string;
  domain: string;
  tags: string[];
  pricing: string;
  createdAt: string;
};

const file = path.join(process.cwd(), "data", "live-launches.json");

function read(): LiveLaunch[] {
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8"));
    return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item.slug === "string") : [];
  } catch {
    return [];
  }
}

function write(items: LiveLaunch[]) {
  try {
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(items, null, 2));
  } catch {
    // The deployed app directory is read-only. Listings are already stored in Firestore.
  }
}

export function listLiveLaunches() {
  return read().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getLiveLaunch(slug: string) {
  return read().find((item) => item.slug === slug) ?? null;
}

export function rememberLaunch(item: LiveLaunch) {
  const items = read().filter((entry) => entry.slug !== item.slug);
  items.unshift(item);
  write(items);
}

export function forgetLaunch(slug: string) {
  const items = read();
  const next = items.filter((entry) => entry.slug !== slug);
  if (next.length !== items.length) write(next);
}
