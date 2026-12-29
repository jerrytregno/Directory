import Link from "next/link";
import { articlesPath } from "@/lib/articles";
import { defaultArticleAuthor } from "@/lib/article-author";
import {
  longDate,
  readingMinutes,
  type StoredArticle,
} from "@/lib/article-store";
import { buttonSecondaryClass } from "@/lib/styles";

const founder = {
  name: defaultArticleAuthor.name,
  role: "Founder & CEO Blazly",
  linkedin: "https://www.linkedin.com/in/jerryton-surya",
};

function authorOf(article: StoredArticle) {
  const name = article.authorName || founder.name;
  return {
    name,
    photo: article.authorImage || defaultArticleAuthor.image,
    role: name === founder.name ? founder.role : "",
    linkedin: name === founder.name ? founder.linkedin : "",
  };
}

function AuthorCard({ author }: { author: ReturnType<typeof authorOf> }) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-line bg-white px-4 py-3.5 ">
      <img
        src={author.photo}
        alt=""
        className="h-14 w-14 shrink-0 rounded-full object-cover"
      />
      <div className="min-w-0">
        <p className="truncate text-[15px] font-semibold text-ink">
          {author.name}
        </p>
        {author.role ? (
          <p className="mt-0.5 text-sm text-muted">{author.role}</p>
        ) : null}
        {author.linkedin ? (
          <a
            href={author.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-[#0a66c2] hover:underline"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
              <path
                fill="currentColor"
                d="M4.98 3.5C4.98 4.88 3.88 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.24 8.48h4.52V24H.24V8.48zM8.34 8.48h4.33v2.12h.06c.6-1.14 2.08-2.34 4.28-2.34 4.58 0 5.42 3.01 5.42 6.93V24h-4.52v-6.86c0-1.64-.03-3.74-2.28-3.74-2.28 0-2.63 1.78-2.63 3.62V24H8.34V8.48z"
              />
            </svg>
            LinkedIn Profile
          </a>
        ) : null}
      </div>
    </div>
  );
}
function headingText(inner: string) {
  const firstLine =
    inner.split(/<(?:p|div|ul|ol|li|h\d|br|blockquote|table|section)\b/i)[0] ||
    "";
  return firstLine
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function headingItems(html: string) {
  const items: { id: string; heading: string; level: number }[] = [];
  const used = new Set<string>();
  const withIds = html.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (match, level, attrs, inner) => {
      const heading = headingText(inner);
      if (
        !heading ||
        Number(level) !== 2 ||
        /^(key takeaways|tl;dr)\b/i.test(heading)
      ) {
        if (heading && Number(level) === 2) {
          const existingId = String(attrs).match(/\sid=["']([^"']+)["']/i)?.[1];
          if (!existingId) {
            const id =
              heading
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, "") || "section";
            return `<h${level} id="${id}"${attrs}>${inner}</h${level}>`;
          }
        }
        return match;
      }
      const existing = String(attrs).match(/\sid=["']([^"']+)["']/i)?.[1];
      const base =
        existing ||
        heading
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") ||
        "section";
      let id = base;
      let count = 2;
      while (used.has(id)) id = `${base}-${count++}`;
      used.add(id);
      items.push({ id, heading, level: Number(level) });
      if (existing) return match;
      return `<h${level} id="${id}"${attrs}>${inner}</h${level}>`;
    },
  );
  return { html: withIds, items };
}

export function PublishedArticle({ article }: { article: StoredArticle }) {
  const body = headingItems(article.contentHtml);
  const minutes = readingMinutes(article.contentHtml);
  const author = authorOf(article);

  return (
    <article className="blog-post mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 sm:py-14">
      <Link href={articlesPath} className={buttonSecondaryClass}>
        <svg
          viewBox="0 0 24 24"
          className="mr-2 h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path
            d="M15 6l-6 6 6 6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Back
      </Link>
      <h1 className="mt-6 max-w-4xl text-3xl font-bold leading-[1.15] tracking-tight text-ink sm:text-3xl">
        {article.metaTitle}
      </h1>
      <p className="mt-5 flex flex-col gap-1.5 text-sm text-muted sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3">
        <span>
          Author:{" "}
          {author.linkedin ? (
            <a
              href={author.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-ink underline decoration-line underline-offset-2 hover:text-pine"
            >
              {author.name}
            </a>
          ) : (
            <span className="font-medium text-ink">{author.name}</span>
          )}
        </span>
        <span aria-hidden="true" className="hidden text-line sm:inline">
          |
        </span>
        <span className="inline-flex items-center gap-1.5">
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="8" />
            <path d="M12 8v4.5l3 1.5" strokeLinecap="round" />
          </svg>
          {minutes} min read
        </span>
        <span aria-hidden="true" className="hidden text-line sm:inline">
          |
        </span>
        <span>{longDate(article.createdAt)}</span>
      </p>
      <div className="mt-6 max-w-md lg:hidden">
        <AuthorCard author={author} />
      </div>
      <div className="mt-10 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div
          className="article-body min-w-0 max-w-3xl text-[1.05rem] leading-8 text-[#334155]"
          dangerouslySetInnerHTML={{ __html: body.html }}
        />
        <aside className="hidden space-y-8 lg:sticky lg:top-24 lg:block">
          <AuthorCard author={author} />
          {body.items.length > 0 ? (
            <nav aria-label="Table of contents">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                Table of contents
              </p>
              <ol className="mt-3 list-none space-y-2.5 border-l border-line p-0">
                {body.items.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      title={item.heading}
                      className="block truncate border-l-2 border-transparent py-0.5 pl-3 text-sm leading-6 text-muted hover:border-pine hover:text-ink"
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
