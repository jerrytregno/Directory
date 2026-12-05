import fs from "node:fs";
import path from "node:path";
import { defaultArticleAuthor } from "@/lib/article-author";
import { articles as seedArticles } from "@/lib/articles";
import type { Article, ArticleBlock } from "@/lib/article-types";
import { getAdminDb } from "@/lib/firebase-admin";

export { defaultArticleAuthor };

export type StoredArticle = {
  id: string;
  slug: string;
  metaTitle: string;
  titleTag: string;
  description: string;
  contentHtml: string;
  authorName: string;
  authorImage: string;
  createdAt: string;
  updatedAt: string;
};

const filePath = path.join(process.cwd(), "data", "published-articles.json");
const COLLECTION = "publishedArticles";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function blockHtml(block: ArticleBlock) {
  if (block.type === "h3") return `<h3>${escapeHtml(block.text)}</h3>`;
  if (block.type === "ul") return `<ul>${block.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
  if (block.type === "ol") return `<ol>${block.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ol>`;
  return `<p>${escapeHtml(block.text)}</p>`;
}

function seedHtml(article: Article) {
  const takeaways = article.takeaways.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  const sections = article.sections
    .map((section) => `<h2>${escapeHtml(section.heading)}</h2>${section.blocks.map(blockHtml).join("")}`)
    .join("");
  return `<p><strong>TL;DR:</strong> ${escapeHtml(article.tldr)}</p><h2>Key takeaways</h2><ul>${takeaways}</ul>${sections}`;
}

function seedRecord(article: Article): StoredArticle {
  const createdAt = new Date(article.date).toISOString();
  return {
    id: article.slug,
    slug: article.slug,
    metaTitle: article.title,
    titleTag: shortTitleTag(article.title),
    description: article.description,
    contentHtml: seedHtml(article),
    authorName: defaultArticleAuthor.name,
    authorImage: defaultArticleAuthor.image,
    createdAt,
    updatedAt: createdAt,
  };
}

function acceptableImage(value: string) {
  return value.startsWith("/") || value.startsWith("https://");
}

function normalizeArticleHtml(html: string) {
  let next = html.trim();
  const wrapped = next.match(/^<div\b[^>]*>([\s\S]*)<\/div>$/i);
  if (wrapped) next = wrapped[1].trim();
  return next.replace(/\sstyle=(?:"[^"]*"|'[^']*')/gi, "");
}

function withAuthor(article: StoredArticle): StoredArticle {
  const image = article.authorImage?.trim();
  return {
    ...article,
    contentHtml: normalizeArticleHtml(article.contentHtml || ""),
    authorName: article.authorName?.trim() || defaultArticleAuthor.name,
    authorImage: image && acceptableImage(image) ? image : defaultArticleAuthor.image,
  };
}

function readBundled(): StoredArticle[] {
  try {
    if (!fs.existsSync(filePath)) return seedArticles.map(seedRecord);
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8")) as StoredArticle[];
    return Array.isArray(parsed) ? parsed.map(withAuthor) : [];
  } catch {
    return seedArticles.map(seedRecord);
  }
}

function isStoredArticle(value: unknown): value is StoredArticle {
  if (!value || typeof value !== "object") return false;
  const article = value as StoredArticle;
  return typeof article.id === "string" && typeof article.slug === "string" && typeof article.metaTitle === "string" && typeof article.contentHtml === "string";
}

async function readRemote() {
  const snap = await getAdminDb().collection(COLLECTION).get();
  return snap.docs.map((item) => item.data() as Partial<StoredArticle> & { deleted?: boolean });
}

async function readArticles() {
  const byId = new Map(readBundled().map((article) => [article.id, article]));
  for (const item of await readRemote()) {
    if (!item.id) continue;
    if (item.deleted) {
      byId.delete(item.id);
      continue;
    }
    if (isStoredArticle(item)) byId.set(item.id, withAuthor(item));
  }
  return [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listStoredArticles() {
  return readArticles();
}

export async function getStoredArticle(id: string) {
  return (await readArticles()).find((article) => article.id === id) ?? null;
}

export async function getStoredArticleBySlug(slug: string) {
  return (await readArticles()).find((article) => article.slug === slug) ?? null;
}

export function plainText(html: string) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export function readingMinutes(html: string) {
  const words = plainText(html).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function longDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export async function listArticleCards() {
  return (await listStoredArticles()).map((article) => ({
    slug: article.slug,
    title: article.metaTitle,
    description: article.description,
    dateShort: shortDate(article.createdAt),
    minutes: readingMinutes(article.contentHtml),
    authorName: article.authorName,
    authorImage: article.authorImage,
  }));
}

export function shortTitleTag(title: string) {
  const clean = title.trim();
  if (clean.length <= 49) return clean;
  const cut = clean.slice(0, 49);
  const space = cut.lastIndexOf(" ");
  return (space > 20 ? cut.slice(0, space) : cut).trim();
}

export function slugifyTitle(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export function sanitizeArticleHtml(html: string) {
  return normalizeArticleHtml(html)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

export async function saveStoredArticle(input: {
  id?: string;
  slug: string;
  metaTitle: string;
  titleTag: string;
  description: string;
  contentHtml: string;
  authorName: string;
  authorImage: string;
}) {
  const articles = await readArticles();
  const slug = slugifyTitle(input.slug);
  if (!slug) throw new Error("Add a URL slug.");
  if (!input.metaTitle.trim()) throw new Error("Add a meta title.");
  const authorName = input.authorName.trim();
  if (authorName.length < 2) throw new Error("Add the author's name.");
  const authorImage = input.authorImage.trim();
  if (!acceptableImage(authorImage)) throw new Error("Add an author photo.");
  const duplicate = articles.find((article) => article.slug === slug && article.id !== input.id);
  if (duplicate) throw new Error("That URL slug is already used.");
  const now = new Date().toISOString();
  const next: StoredArticle = {
    id: input.id || `${slug}-${now.slice(0, 10)}`,
    slug,
    metaTitle: input.metaTitle.trim(),
    titleTag: shortTitleTag(input.titleTag),
    description: input.description.trim(),
    contentHtml: sanitizeArticleHtml(input.contentHtml),
    authorName,
    authorImage,
    createdAt: articles.find((article) => article.id === input.id)?.createdAt ?? now,
    updatedAt: now,
  };
  await getAdminDb().collection(COLLECTION).doc(next.id).set({ ...next, deleted: false });
  return next;
}

export async function deleteStoredArticle(id: string) {
  if (!id) return;
  await getAdminDb().collection(COLLECTION).doc(id).set({ id, deleted: true, updatedAt: new Date().toISOString() }, { merge: true });
}
