import type { Metadata } from "next";
import { ArticleCardGrid } from "@/components/ArticleCards";
import { listArticleCards } from "@/lib/article-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Articles",
  description: "Practical guides on submitting a SaaS product, writing a listing, and what to do after it is approved.",
};

export default async function ArticlesPage() {
  const articles = await listArticleCards();
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-pine">Articles</p>
      <h1 className="mt-2 max-w-2xl text-4xl font-bold tracking-tight text-ink">Guides for listing a product</h1>
      <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
        Choose a directory, write a listing people can understand, and keep the page accurate after it is approved.
      </p>
      <div className="mt-8">
        <ArticleCardGrid items={articles} />
      </div>
    </div>
  );
}
