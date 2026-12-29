"use client";

import { useActionState, useState } from "react";
import { usePathname } from "next/navigation";
import { unlockArticleAdmin } from "@/lib/actions/article-admin";

export function ArticlePasswordForm() {
  const [state, action, pending] = useActionState(unlockArticleAdmin, {});
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();

  return (
    <form
      action={action}
      className="mx-auto mt-16 w-full max-w-md rounded-md border border-line bg-white p-8 "
    >
      <h1 className="text-3xl font-bold tracking-tight text-ink">
        Article admin
      </h1>
      <p className="mt-2 text-sm leading-6 text-muted">
        Enter the password to publish articles.
      </p>
      {state.error ? (
        <p className="mt-4 rounded-md bg-[#fff1f2] px-3 py-2 text-sm text-rose">
          {state.error}
        </p>
      ) : null}
      <input type="hidden" name="next" value={pathname} />
      <label
        className="mt-6 block text-sm font-semibold text-ink"
        htmlFor="article-admin-password"
      >
        Password
      </label>
      <div className="relative mt-2">
        <input
          id="article-admin-password"
          name="password"
          type={visible ? "text" : "password"}
          required
          autoComplete="current-password"
          className="h-12 w-full rounded-md border border-line bg-white px-3 pr-16 text-sm outline-none focus:border-pine"
        />
        <button
          type="button"
          className="absolute inset-y-0 right-3 text-xs font-semibold text-muted"
          onClick={() => setVisible((value) => !value)}
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      <button
        type="submit"
        disabled={pending}
        className="mt-5 h-11 w-full rounded-md bg-pine text-sm font-semibold text-white hover:bg-pine-dark disabled:opacity-60"
      >
        {pending ? "Checking..." : "Continue"}
      </button>
    </form>
  );
}
