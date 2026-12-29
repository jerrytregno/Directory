import Link from "next/link";
import { removeArticle } from "@/lib/actions/article-admin";
import { listStoredArticles, shortDate } from "@/lib/article-store";

export default async function ArticleAdminPage() {
  const articles = await listStoredArticles();

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-md border border-line bg-white px-5 py-6 sm:px-7">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-pine">
            Articles
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            Blog manager{" "}
            <span className="ml-2 align-middle text-sm font-semibold text-muted">
              {articles.length} blogs
            </span>
          </h1>
          <p className="mt-2 text-sm text-muted">
            Create, edit, and publish articles.
          </p>
        </div>
        <Link
          href="/admin/article/new"
          className="inline-flex h-10 items-center rounded-md bg-pine px-4 text-sm font-semibold text-white hover:bg-pine-dark"
        >
          + Create new
        </Link>
      </div>
      <ul className="mt-6 space-y-3">
        {articles.map((article) => (
          <li
            key={article.id}
            className="flex flex-col gap-4 rounded-md border border-line bg-white px-4 py-4 transition hover:border-pine/30 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-center gap-3">
              <img
                src={article.authorImage}
                alt=""
                className="h-12 w-12 shrink-0 rounded-full object-cover ring-4 ring-mist"
              />
              <div className="min-w-0">
                <p className="truncate font-semibold text-ink">
                  {article.metaTitle}
                </p>
                <p className="mt-1 truncate text-sm text-ink">
                  {article.authorName}
                </p>
                <p className="mt-0.5 truncate text-xs text-muted">
                  {shortDate(article.createdAt)} · /articles/{article.slug}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link
                href={`/articles/${article.slug}`}
                className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-sand"
              >
                View
              </Link>
              <Link
                href={`/admin/article/${article.id}`}
                className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-sand"
              >
                Edit
              </Link>
              <form action={removeArticle}>
                <input type="hidden" name="id" value={article.id} />
                <input type="hidden" name="slug" value={article.slug} />
                <button
                  type="submit"
                  className="rounded-lg border border-[#f0d0d0] px-2.5 py-1.5 text-xs font-semibold text-[#9f1239] hover:bg-[#fff1f0]"
                >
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
