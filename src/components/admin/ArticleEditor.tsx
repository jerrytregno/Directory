"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { publishArticle } from "@/lib/actions/article-admin";
import { defaultArticleAuthor } from "@/lib/article-author";
import type { StoredArticle } from "@/lib/article-store";
import { buttonSecondaryClass } from "@/lib/styles";

function run(command: string, value?: string) {
  document.execCommand(command, false, value);
}

export function ArticleEditor({
  article,
  error,
}: {
  article?: StoredArticle | null;
  error?: string;
}) {
  const body = useRef<HTMLDivElement>(null);
  const [slug, setSlug] = useState(article?.slug || "");

  return (
    <form
      action={publishArticle}
      className="w-full space-y-4"
      onSubmit={(event) => {
        const field = event.currentTarget.elements.namedItem("contentHtml");
        if (field instanceof HTMLInputElement)
          field.value = body.current?.innerHTML || "";
      }}
    >
      <div className="sticky top-16 z-30 flex items-center justify-between gap-3 rounded-md border border-line bg-white/95 px-3 py-3 backdrop-blur sm:top-[72px]">
        <Link href="/admin/article" className={buttonSecondaryClass}>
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
        <button
          type="submit"
          className="h-10 rounded-md bg-pine px-4 text-sm font-semibold text-white hover:bg-pine-dark"
        >
          Publish
        </button>
      </div>
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-pine">
          {article ? "Editing" : "New article"}
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink">
          {article ? article.metaTitle : "Write a new article"}
        </h1>
      </div>
      {error ? (
        <p className="rounded-md bg-[#fff1f0] px-3 py-2 text-sm text-[#9f1239]">
          {error}
        </p>
      ) : null}
      <input type="hidden" name="id" value={article?.id || ""} />
      <input
        type="hidden"
        name="contentHtml"
        defaultValue={article?.contentHtml || ""}
      />

      <section className="rounded-md border border-line bg-white p-5">
        <label className="text-sm font-semibold text-ink" htmlFor="slug">
          URL slug
        </label>
        <div className="mt-2 flex overflow-hidden rounded-md border border-line">
          <span className="flex items-center bg-sand px-3 text-sm text-muted">
            /articles/
          </span>
          <input
            id="slug"
            name="slug"
            required
            value={slug}
            placeholder="article-slug"
            onChange={(event) => setSlug(event.target.value)}
            className="h-11 min-w-0 flex-1 px-3 text-sm outline-none"
          />
        </div>
        <p className="mt-2 text-xs text-muted">
          Public page: /articles/{slug || "your-slug"}
        </p>
      </section>

      <CountedField
        id="metaTitle"
        name="metaTitle"
        label="Meta title"
        defaultValue={article?.metaTitle || ""}
        recommended={60}
        hint="Shown as the on-page headline."
      />
      <CountedField
        id="titleTag"
        name="titleTag"
        label="Title tag"
        defaultValue={article?.titleTag || ""}
        max={49}
        hint="Shown in search results and the browser tab. Keep the primary keyword. The meta title stays the on-page headline."
      />
      <section className="rounded-md border border-line bg-white p-5">
        <label className="text-sm font-semibold text-ink" htmlFor="description">
          Meta description
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={3}
          defaultValue={article?.description || ""}
          className="mt-2 w-full rounded-md border border-line px-3 py-2 text-sm outline-none focus:border-pine"
        />
      </section>

      <section className="rounded-md border border-line bg-white p-5">
        <label className="text-sm font-semibold text-ink" htmlFor="authorName">
          Author name
        </label>
        <input
          id="authorName"
          name="authorName"
          required
          maxLength={80}
          defaultValue={article?.authorName || defaultArticleAuthor.name}
          className="mt-2 h-11 w-full rounded-md border border-line px-3 text-sm outline-none focus:border-pine"
        />
        <p className="mt-4 text-sm font-semibold text-ink">Author photo</p>
        <img
          src={article?.authorImage || defaultArticleAuthor.image}
          alt=""
          className="mt-2 h-16 w-16 rounded-full object-cover"
        />
        <input
          type="hidden"
          name="existingAuthorImage"
          value={article?.authorImage || defaultArticleAuthor.image}
        />
        <input
          className="mt-3 block w-full text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-sand file:px-3 file:py-2 file:text-sm file:font-semibold file:text-ink"
          type="file"
          name="authorImage"
          accept="image/png,image/jpeg,image/webp,image/gif"
        />
      </section>

      <section className="rounded-md border border-line bg-white p-5">
        <p className="text-sm font-semibold text-ink">Blog content</p>
        <div className="mt-3 flex flex-wrap gap-1 border-b border-line pb-3">
          <Tool label="P" command="formatBlock" value="p" />
          <Tool label="H2" command="formatBlock" value="h2" />
          <Tool label="H3" command="formatBlock" value="h3" />
          <Tool label="B" command="bold" />
          <Tool label="I" command="italic" />
          <Tool label="List" command="insertUnorderedList" />
          <Tool label="1." command="insertOrderedList" />
          <button
            type="button"
            className="rounded-lg px-2.5 py-1 text-xs font-semibold text-ink hover:bg-sand"
            onMouseDown={(event) => {
              event.preventDefault();
              const url = window.prompt("Link URL", "https://");
              if (url) run("createLink", url);
            }}
          >
            Link
          </button>
        </div>
        <div
          ref={body}
          contentEditable
          suppressContentEditableWarning
          className="article-body mt-4 min-h-80 text-ink outline-none"
          dangerouslySetInnerHTML={{ __html: article?.contentHtml || "" }}
        />
      </section>
    </form>
  );
}

function CountedField({
  id,
  name,
  label,
  defaultValue,
  recommended,
  max,
  hint,
}: {
  id: string;
  name: string;
  label: string;
  defaultValue: string;
  recommended?: number;
  max?: number;
  hint: string;
}) {
  const limit = max ?? recommended ?? 0;
  return (
    <section className="rounded-md border border-line bg-white p-5">
      <label className="text-sm font-semibold text-ink" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        name={name}
        required
        maxLength={max}
        defaultValue={defaultValue}
        className="mt-2 h-11 w-full rounded-md border border-line px-3 text-sm outline-none focus:border-pine"
        onInput={(event) => {
          const count = event.currentTarget.value.length;
          const note =
            event.currentTarget.parentElement?.querySelector("[data-count]");
          if (note)
            note.textContent = `${count}/${limit} characters${max ? " max" : " recommended"}`;
        }}
      />
      <p data-count className="mt-2 text-xs text-muted">
        {defaultValue.length}/{limit} characters{max ? " max" : " recommended"}
      </p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </section>
  );
}

function Tool({
  label,
  command,
  value,
}: {
  label: string;
  command: string;
  value?: string;
}) {
  return (
    <button
      type="button"
      className="rounded-lg px-2.5 py-1 text-xs font-bold text-ink hover:bg-sand"
      onMouseDown={(event) => {
        event.preventDefault();
        run(command, value);
      }}
    >
      {label}
    </button>
  );
}
