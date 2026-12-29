import Link from "next/link";

export type ArticleCardModel = {
  slug: string;
  title: string;
  description: string;
  dateShort: string;
  minutes: number;
};

export function ArticleCard({
  article,
}: {
  article: ArticleCardModel;
  tone?: number;
}) {
  return (
    <Link
      href={`/articles/${article.slug}`}
      className="group flex min-h-56 flex-col rounded-md border border-line bg-white p-5 transition hover:border-pine/40"
    >
      <p className="text-xs font-medium text-muted">
        {article.dateShort} · {article.minutes} min read
      </p>
      <h3 className="mt-3 text-lg font-semibold leading-6 text-ink">
        {article.title}
      </h3>
      <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted">
        {article.description}
      </p>
      <span className="mt-auto pt-4 text-sm font-semibold text-pine group-hover:underline">
        Read article
      </span>
    </Link>
  );
}

export function ArticleCardGrid({ items }: { items: ArticleCardModel[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((article) => (
        <ArticleCard key={article.slug} article={article} />
      ))}
    </div>
  );
}
