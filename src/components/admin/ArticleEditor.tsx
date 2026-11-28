"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { publishArticle } from "@/lib/actions/article-admin";
import type { StoredArticle } from "@/lib/article-store";

function run(command: string, value?: string) {
  document.execCommand(command, false, value);
}

export function ArticleEditor({ article, error }: { article?: StoredArticle | null; error?: string }) {
  const body = useRef<HTMLDivElement>(null);
  const [slug, setSlug] = useState(article?.slug || "");

  return (
    <form
      action={publishArticle}
      className="w-full space-y-4"
      onSubmit={(event) => {
        const field = event.currentTarget.elements.namedItem("contentHtml");
        if (field instanceof HTMLInputElement) field.value = body.current?.innerHTML || "";
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <Link href="/admin/article" className="text-sm font-medium text-[#6d675f] hover:text-[#161616]">
            All articles
          </Link>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#161616]">{article ? "Edit article" : "New article"}</h1>
        </div>
        <button type="submit" className="h-10 rounded-xl bg-[#2457c5] px-4 text-sm font-semibold text-white">
          Publish
        </button>
      </div>
      {error ? <p className="rounded-xl bg-[#fff1f0] px-3 py-2 text-sm text-[#9f1239]">{error}</p> : null}
      <input type="hidden" name="id" value={article?.id || ""} />
      <input type="hidden" name="contentHtml" defaultValue={article?.contentHtml || ""} />

      <section className="rounded-2xl border border-[#ece7e1] bg-white p-5">
        <label className="text-sm font-semibold text-[#161616]" htmlFor="slug">
          URL slug
        </label>
        <div className="mt-2 flex overflow-hidden rounded-xl border border-[#e6e1da]">
          <span className="flex items-center bg-[#f6f4f1] px-3 text-sm text-[#6d675f]">/articles/</span>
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
        <p className="mt-2 text-xs text-[#8a847c]">Public page: /articles/{slug || "your-slug"}</p>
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
        hint='Shown in search results and the browser tab. Keep the primary keyword. The meta title stays the on-page headline.'
      />
      <section className="rounded-2xl border border-[#ece7e1] bg-white p-5">
        <label className="text-sm font-semibold text-[#161616]" htmlFor="description">
          Meta description
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={3}
          defaultValue={article?.description || ""}
          className="mt-2 w-full rounded-xl border border-[#e6e1da] px-3 py-2 text-sm outline-none focus:border-[#2457c5]"
        />
      </section>

      <section className="rounded-2xl border border-[#ece7e1] bg-white p-5">
        <p className="text-sm font-semibold text-[#161616]">Blog content</p>
        <div className="mt-3 flex flex-wrap gap-1 border-b border-[#eeeae6] pb-3">
          <Tool label="P" command="formatBlock" value="p" />
          <Tool label="H2" command="formatBlock" value="h2" />
          <Tool label="H3" command="formatBlock" value="h3" />
          <Tool label="B" command="bold" />
          <Tool label="I" command="italic" />
          <Tool label="List" command="insertUnorderedList" />
          <Tool label="1." command="insertOrderedList" />
          <button
            type="button"
            className="rounded-lg px-2.5 py-1 text-xs font-semibold text-[#3a3a3a] hover:bg-[#f4f2ef]"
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
          className="article-body mt-4 min-h-80 text-[#23170f] outline-none"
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
    <section className="rounded-2xl border border-[#ece7e1] bg-white p-5">
      <label className="text-sm font-semibold text-[#161616]" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        name={name}
        required
        maxLength={max}
        defaultValue={defaultValue}
        className="mt-2 h-11 w-full rounded-xl border border-[#e6e1da] px-3 text-sm outline-none focus:border-[#2457c5]"
        onInput={(event) => {
          const count = event.currentTarget.value.length;
          const note = event.currentTarget.parentElement?.querySelector("[data-count]");
          if (note) note.textContent = `${count}/${limit} characters${max ? " max" : " recommended"}`;
        }}
      />
      <p data-count className="mt-2 text-xs text-[#8a847c]">
        {defaultValue.length}/{limit} characters{max ? " max" : " recommended"}
      </p>
      <p className="mt-1 text-xs text-[#8a847c]">{hint}</p>
    </section>
  );
}

function Tool({ label, command, value }: { label: string; command: string; value?: string }) {
  return (
    <button
      type="button"
      className="rounded-lg px-2.5 py-1 text-xs font-bold text-[#3a3a3a] hover:bg-[#f4f2ef]"
      onMouseDown={(event) => {
        event.preventDefault();
        run(command, value);
      }}
    >
      {label}
    </button>
  );
}
