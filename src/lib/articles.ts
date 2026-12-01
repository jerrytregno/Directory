import { freeSaasDirectories } from "@/lib/article-bodies/free-saas-directories";

export type { Article, ArticleBlock, ArticleSection } from "@/lib/article-types";

export const articlesPath = "/articles";

export const articles = [freeSaasDirectories];

export function getArticle(slug: string) {
  return articles.find((article) => article.slug === slug);
}

export const popularArticle = {
  navLabel: "Article",
  title: articles[0].title,
  href: `${articlesPath}/${articles[0].slug}`,
  description: articles[0].description,
  date: articles[0].dateShort,
  minutes: articles[0].minutes,
  author: articles[0].author,
};
