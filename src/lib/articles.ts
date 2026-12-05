import type { Article, ArticleBlock, ArticleSection } from "@/lib/article-types";

export type { Article, ArticleBlock, ArticleSection };

export const articlesPath = "/articles";

export const articles: Article[] = [];

export function getArticle(slug: string) {
  return articles.find((article) => article.slug === slug);
}

export const popularArticle = null;
