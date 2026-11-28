import Link from "next/link";

export type ArticleCardModel = {
  slug: string;
  title: string;
  description: string;
  dateShort: string;
  minutes: number;
};

export function ArticleCard({ article }: { article: ArticleCardModel; tone?: number }) {
  return (
    <Link
      href={`/articles/${article.slug}`}
      className="group flex min-h-72 flex-col overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-pine/30 hover:shadow-[0_16px_40px_rgba(99,91,255,0.12)]"
    >
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-mist text-pine">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M6 4.5h9.5A2.5 2.5 0 0 1 18 7v12.5H8.5A2.5 2.5 0 0 0 6 22V4.5Z" />
          <path d="M6 4.5A2.5 2.5 0 0 1 8.5 2H18" />
        </svg>
      </span>
      <p className="mt-6 text-xs font-medium text-muted">{article.dateShort} · {article.minutes} min read</p>
      <h3 className="mt-3 text-lg font-extrabold leading-6 tracking-tight text-ink">{article.title}</h3>
      <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted">{article.description}</p>
      <span className="mt-auto pt-4 text-sm font-semibold text-pine group-hover:underline">Read article</span>
    </Link>
  );
}

export function ArticleCardGrid({ items }: { items: ArticleCardModel[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((article, index) => (
        <ArticleCard key={article.slug} article={article} tone={index} />
      ))}
    </div>
  );
}
