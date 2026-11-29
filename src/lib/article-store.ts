import fs from "node:fs";
import path from "node:path";
import { defaultArticleAuthor } from "@/lib/article-author";
import { articles as seedArticles } from "@/lib/articles";
import type { Article, ArticleBlock } from "@/lib/article-types";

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

function withAuthor(article: StoredArticle): StoredArticle {
  const image = article.authorImage?.trim();
  return {
    ...article,
    authorName: article.authorName?.trim() || defaultArticleAuthor.name,
    authorImage: image?.startsWith("/") ? image : defaultArticleAuthor.image,
  };
}

function readFile(): StoredArticle[] {
  if (!fs.existsSync(filePath)) {
    const seeded = seedArticles.map(seedRecord);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(seeded, null, 2));
    return seeded;
  }
  const parsed = JSON.parse(fs.readFileSync(filePath, "utf8")) as StoredArticle[];
  return Array.isArray(parsed) ? parsed.map(withAuthor) : [];
}

function writeFile(articles: StoredArticle[]) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(articles, null, 2));
}

export function listStoredArticles() {
  return readFile().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getStoredArticle(id: string) {
  return readFile().find((article) => article.id === id) ?? null;
}

export function getStoredArticleBySlug(slug: string) {
  return readFile().find((article) => article.slug === slug) ?? null;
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

export function listArticleCards() {
  return listStoredArticles().map((article) => ({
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
  return html
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+=(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

export function saveStoredArticle(input: {
  id?: string;
  slug: string;
  metaTitle: string;
  titleTag: string;
  description: string;
  contentHtml: string;
  authorName: string;
  authorImage: string;
}) {
  const articles = readFile();
  const slug = slugifyTitle(input.slug);
  if (!slug) throw new Error("Add a URL slug.");
  if (!input.metaTitle.trim()) throw new Error("Add a meta title.");
  const authorName = input.authorName.trim();
  if (authorName.length < 2) throw new Error("Add the author's name.");
  const authorImage = input.authorImage.trim();
  if (!authorImage.startsWith("/")) throw new Error("Add an author photo.");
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
  const without = articles.filter((article) => article.id !== next.id);
  writeFile([next, ...without]);
  return next;
}

export function deleteStoredArticle(id: string) {
  writeFile(readFile().filter((article) => article.id !== id));
}
