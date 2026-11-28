import { afterApproval } from "@/lib/article-bodies/after-approval";
import { chooseACategory } from "@/lib/article-bodies/choose-a-category";
import { freeOrPaid } from "@/lib/article-bodies/free-or-paid";
import { homepageMatch } from "@/lib/article-bodies/homepage-match";
import { saasDirectory } from "@/lib/article-bodies/saas-directory";
import { writeTheListing } from "@/lib/article-bodies/write-the-listing";

export type { Article, ArticleBlock, ArticleSection } from "@/lib/article-types";

export const articlesPath = "/articles";

export const articles = [saasDirectory, writeTheListing, freeOrPaid, chooseACategory, afterApproval, homepageMatch];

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
