import Link from "next/link";
import { articlesPath } from "@/lib/articles";
import { longDate, readingMinutes, type StoredArticle } from "@/lib/article-store";
import { buttonSecondaryClass } from "@/lib/styles";
function headingText(inner: string) {
  const firstLine = inner.split(/<(?:p|div|ul|ol|li|h\d|br|blockquote|table|section)\b/i)[0] || "";
  return firstLine.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function headingItems(html: string) {
  const items: { id: string; heading: string; level: number }[] = [];
  const used = new Set<string>();
  const withIds = html.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi, (match, level, attrs, inner) => {
    const heading = headingText(inner);
    if (!heading || Number(level) !== 2 || /^(key takeaways|tl;dr)\b/i.test(heading)) {
      if (heading && Number(level) === 2) {
        const existingId = String(attrs).match(/\sid=["']([^"']+)["']/i)?.[1];
        if (!existingId) {
          const id = heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
          return `<h${level} id="${id}"${attrs}>${inner}</h${level}>`;
        }
      }
      return match;
    }
    const existing = String(attrs).match(/\sid=["']([^"']+)["']/i)?.[1];
    const base = existing || heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "section";
    let id = base;
    let count = 2;
    while (used.has(id)) id = `${base}-${count++}`;
    used.add(id);
    items.push({ id, heading, level: Number(level) });
    if (existing) return match;
    return `<h${level} id="${id}"${attrs}>${inner}</h${level}>`;
  });
  return { html: withIds, items };
}

export function PublishedArticle({ article }: { article: StoredArticle }) {
  const body = headingItems(article.contentHtml);
  const minutes = readingMinutes(article.contentHtml);

  return (
    <article className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <Link href={articlesPath} className={buttonSecondaryClass}>
        <svg viewBox="0 0 24 24" className="mr-2 h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Back
      </Link>
      <h1 className="mt-6 max-w-4xl text-4xl font-bold leading-[1.15] tracking-[-0.035em] text-[#111] sm:text-5xl">{article.metaTitle}</h1>
      <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#6d675f]">
        <span className="inline-flex items-center gap-1.5">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <circle cx="12" cy="12" r="8" />
            <path d="M12 8v4.5l3 1.5" strokeLinecap="round" />
          </svg>
          {minutes} min read
        </span>
        <span aria-hidden="true" className="text-[#d0cbc4]">|</span>
        <span>{longDate(article.createdAt)}</span>
      </p>
      <div className="mt-10 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="article-body min-w-0 max-w-3xl text-[1.05rem] leading-8 text-[#3f3a36]" dangerouslySetInnerHTML={{ __html: body.html }} />
        <aside className="lg:sticky lg:top-24">
          {body.items.length > 0 ? (
            <nav aria-label="Table of contents">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8a847c]">Table of contents</p>
              <ol className="mt-3 list-none space-y-2.5 border-l border-[#e7e2db] p-0">
                {body.items.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      title={item.heading}
                      className="block truncate border-l-2 border-transparent py-0.5 pl-3 text-sm leading-6 text-[#4d4843] hover:border-[#2457c5] hover:text-[#161616]"
                    >
                      {item.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}
        </aside>
      </div>
    </article>
  );
}
