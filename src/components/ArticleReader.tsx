import Link from "next/link";
import type { Article, ArticleBlock } from "@/lib/articles";
import { articlesPath } from "@/lib/articles";
function Block({ block }: { block: ArticleBlock }) {
  if (block.type === "h3") {
    return (
      <h3 className="mt-8 text-xl font-bold tracking-tight text-[#161616]">
        {block.text}
      </h3>
    );
  }
  if (block.type === "ul" || block.type === "ol") {
    const Tag = block.type === "ol" ? "ol" : "ul";
    return (
      <Tag
        className={`mt-4 space-y-3 pl-5 text-[1.05rem] leading-8 text-[#3f3a36] ${block.type === "ol" ? "list-decimal" : "list-disc"}`}
      >
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </Tag>
    );
  }
  return (
    <p className="mt-4 text-[1.05rem] leading-8 text-[#3f3a36]">{block.text}</p>
  );
}

export function ArticleReader({ article }: { article: Article }) {
  const toc = [
    { id: "key-takeaways", heading: "Key takeaways" },
    ...article.sections.map((section) => ({
      id: section.id,
      heading: section.heading,
    })),
  ];

  return (
    <article className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <Link
        href={articlesPath}
        className="text-sm font-medium text-[#6b6560] hover:text-[#161616]"
      >
        All articles
      </Link>
      <h1 className="mt-6 max-w-4xl text-3xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-4xl">
        {article.title}
      </h1>
      <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#6d675f]">
        <span>
          Author:{" "}
          <span className="font-semibold text-[#2457c5]">{article.author}</span>
        </span>
        <span aria-hidden="true" className="text-[#d0cbc4]">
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
          {article.minutes} min read
        </span>
        <span aria-hidden="true" className="text-[#d0cbc4]">
          |
        </span>
        <span>{article.date}</span>
      </p>

      <div className="mt-10 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 max-w-3xl">
          <p className="text-[1.05rem] leading-8 text-[#3f3a36]">
            <strong className="font-bold text-[#161616]">TL;DR: </strong>
            {article.tldr}
          </p>

          <h2
            id="key-takeaways"
            className="mt-10 scroll-mt-24 text-[1.7rem] font-bold tracking-tight text-[#161616]"
          >
            Key takeaways
          </h2>
          <ul className="mt-4 list-disc space-y-3 pl-5 text-[1.05rem] leading-8 text-[#3f3a36]">
            {article.takeaways.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          {article.sections.map((section) => (
            <section key={section.id} className="mt-10">
              <h2
                id={section.id}
                className="scroll-mt-24 text-[1.7rem] font-bold tracking-tight text-[#161616]"
              >
                {section.heading}
              </h2>
              {section.blocks.map((block, index) => (
                <Block key={`${section.id}-${index}`} block={block} />
              ))}
            </section>
          ))}

          <p className="mt-12 border-t border-[#e7e2db] pt-6 text-[1.02rem] leading-8 text-[#3f3a36]">
            Submit a product for free on{" "}
            <Link
              href="/submit"
              className="font-semibold text-[#2457c5] hover:underline"
            >
              SaaSListingHub
            </Link>
            . It is reviewed before it appears.
          </p>
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="rounded-md border border-[#ece7e1] bg-white p-4">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#f3e2d4] text-sm font-bold text-[#9a3f14]">
                S
              </span>
              <span>
                <span className="block text-sm font-semibold text-[#161616]">
                  {article.author}
                </span>
                <span className="mt-0.5 block text-xs text-[#6d675f]">
                  {article.role}
                </span>
              </span>
            </div>
          </div>

          <nav className="mt-8" aria-label="Table of contents">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8a847c]">
              Table of contents
            </p>
            <ol className="mt-3 list-none space-y-2.5 border-l border-[#e7e2db] p-0">
              {toc.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="block border-l-2 border-transparent py-0.5 pl-3 text-sm leading-6 text-[#4d4843] hover:border-[#2457c5] hover:text-[#161616]"
                  >
                    {item.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
      </div>
    </article>
  );
}
