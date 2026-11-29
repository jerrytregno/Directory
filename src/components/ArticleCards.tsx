import Link from "next/link";

export type ArticleCardModel = {
  slug: string;
  title: string;
  description: string;
  dateShort: string;
  minutes: number;
};

const tones = [
  { wash: "bg-[#f4f2ff]", icon: "bg-white text-pine", bar: "bg-pine" },
  { wash: "bg-[#eef6ff]", icon: "bg-white text-[#2563eb]", bar: "bg-[#2563eb]" },
  { wash: "bg-[#f3fbf6]", icon: "bg-white text-[#0f766e]", bar: "bg-[#0f766e]" },
  { wash: "bg-[#fff7ed]", icon: "bg-white text-[#c2410c]", bar: "bg-[#ea580c]" },
  { wash: "bg-[#fdf2f8]", icon: "bg-white text-[#be185d]", bar: "bg-[#db2777]" },
  { wash: "bg-[#f5f3ff]", icon: "bg-white text-[#6d28d9]", bar: "bg-[#7c3aed]" },
];

export function ArticleCard({ article, tone = 0 }: { article: ArticleCardModel; tone?: number }) {
  const color = tones[tone % tones.length];
  return (
    <Link
      href={`/articles/${article.slug}`}
      className={`group flex min-h-72 flex-col overflow-hidden rounded-2xl border border-line ${color.wash} p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(99,91,255,0.12)]`}
    >
      <span className={`h-1 w-10 rounded-full ${color.bar}`} />
      <span className={`mt-4 grid h-11 w-11 place-items-center rounded-xl ${color.icon}`}>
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
