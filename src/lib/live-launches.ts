import { readFileSync } from "fs";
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

export function listLiveLaunches() {
  return read().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getLiveLaunch(slug: string) {
  return read().find((item) => item.slug === slug) ?? null;
}

export function rememberLaunch(_item: LiveLaunch) {
  // Listings are stored in Firestore. The hosted server cannot write this file.
}

export function forgetLaunch(_slug: string) {
  // Listings are stored in Firestore. The hosted server cannot write this file.
}
