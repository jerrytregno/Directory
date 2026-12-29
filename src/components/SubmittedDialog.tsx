"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { SCRAPE_DRAFT_KEY } from "@/components/ScrapeReview";

export function SubmittedDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(true);

  const close = useCallback(() => {
    setOpen(false);
    const url = new URL(window.location.href);
    url.searchParams.delete("submitted");
    const query = url.searchParams.toString();
    router.replace(query ? `${url.pathname}?${query}` : url.pathname);
  }, [router]);

  useEffect(() => {
    sessionStorage.removeItem(SCRAPE_DRAFT_KEY);
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#111827]/40 px-4"
      role="presentation"
      onMouseDown={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="submitted-dialog-title"
        className="w-full max-w-md rounded-md border border-line bg-white p-6 shadow-[0_24px_60px_rgba(17,24,39,0.18)]"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <p
          id="submitted-dialog-title"
          className="text-center text-lg font-semibold text-ink"
        >
          Submitted Successfully!
        </p>
        <p className="mt-3 text-center text-sm leading-6 text-ink">
          Your product has been submitted and is awaiting approval from our
          team. We’ll review it and share feedback or an approval update soon.
        </p>
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            className="inline-flex h-10 items-center rounded-md bg-pine px-5 text-sm font-semibold text-white hover:bg-pine-dark"
            onClick={close}
          >
            OK
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
