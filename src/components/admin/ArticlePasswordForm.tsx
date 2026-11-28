"use client";

import { useActionState, useState } from "react";
import { usePathname } from "next/navigation";
import { unlockArticleAdmin } from "@/lib/actions/article-admin";

export function ArticlePasswordForm() {
  const [state, action, pending] = useActionState(unlockArticleAdmin, {});
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();

  return (
    <form action={action} className="mx-auto mt-16 w-full max-w-md rounded-3xl border border-[#ece7e1] bg-white p-8 shadow-sm">
      <h1 className="text-3xl font-bold tracking-tight text-[#161616]">Article admin</h1>
      <p className="mt-2 text-sm leading-6 text-[#6d675f]">Enter the password to publish articles.</p>
      {state.error ? <p className="mt-4 rounded-xl bg-[#fff1f0] px-3 py-2 text-sm text-[#9f1239]">{state.error}</p> : null}
      <input type="hidden" name="next" value={pathname} />
      <label className="mt-6 block text-sm font-semibold text-[#161616]" htmlFor="article-admin-password">
        Password
      </label>
      <div className="relative mt-2">
        <input
          id="article-admin-password"
          name="password"
          type={visible ? "text" : "password"}
          required
          autoComplete="current-password"
          className="h-12 w-full rounded-xl border border-[#e6e1da] bg-white px-3 pr-16 text-sm outline-none focus:border-[#2457c5]"
        />
        <button type="button" className="absolute inset-y-0 right-3 text-xs font-semibold text-[#6d675f]" onClick={() => setVisible((value) => !value)}>
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      <button type="submit" disabled={pending} className="mt-5 h-11 w-full rounded-xl bg-[#2457c5] text-sm font-semibold text-white disabled:opacity-60">
        {pending ? "Checking..." : "Continue"}
      </button>
    </form>
  );
}
