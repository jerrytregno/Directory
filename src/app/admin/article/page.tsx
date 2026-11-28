import Link from "next/link";
import { removeArticle } from "@/lib/actions/article-admin";
import { listStoredArticles, shortDate } from "@/lib/article-store";

export default function ArticleAdminPage() {
  const articles = listStoredArticles();

  return (
    <div className="w-full">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Blog manager <span className="ml-2 align-middle text-sm font-semibold text-muted">{articles.length} blogs</span>
          </h1>
          <p className="mt-1 text-sm text-muted">Create, edit, and publish articles.</p>
        </div>
        <Link href="/admin/article/new" className="inline-flex h-10 items-center rounded-xl bg-pine px-4 text-sm font-semibold text-white hover:bg-pine-dark">
          + Create new
        </Link>
      </div>
      <ul className="mt-6 space-y-3">
        {articles.map((article) => (
          <li key={article.id} className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-white px-4 py-4">
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink">{article.metaTitle}</p>
              <p className="mt-1 text-xs text-muted">
                {shortDate(article.createdAt)} · /articles/{article.slug}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link href={`/articles/${article.slug}`} className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-sand">
                View
              </Link>
              <Link href={`/admin/article/${article.id}`} className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-sand">
                Edit
              </Link>
              <form action={removeArticle}>
                <input type="hidden" name="id" value={article.id} />
                <input type="hidden" name="slug" value={article.slug} />
                <button type="submit" className="rounded-lg border border-[#f0d0d0] px-2.5 py-1.5 text-xs font-semibold text-[#9f1239] hover:bg-[#fff1f0]">
                  Delete
                </button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
