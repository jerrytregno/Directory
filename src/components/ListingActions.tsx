"use client";

import { useEffect, useState } from "react";
import { useActionState } from "react";
import {
  submitClaim,
  submitReport,
  submitReview,
  toggleBookmark,
} from "@/lib/actions/community";
import { Notice } from "@/components/Notice";
import { buttonSecondaryClass, inputClass } from "@/lib/styles";
import { initialActionState } from "@/lib/types";

export function TrackView({ slug }: { slug: string }) {
  useEffect(() => {
    fetch(`/api/listings/${slug}/view`, { method: "POST" }).catch(
      () => undefined,
    );
  }, [slug]);
  return null;
}

export function BookmarkButton({
  listingId,
  slug,
  saved,
}: {
  listingId: string;
  slug: string;
  saved: boolean;
}) {
  return (
    <form action={toggleBookmark}>
      <input type="hidden" name="listingId" value={listingId} />
      <input type="hidden" name="slug" value={slug} />
      <button type="submit" className={buttonSecondaryClass}>
        {saved ? "Saved" : "Save"}
      </button>
    </form>
  );
}

export function ShareButton({ slug, name }: { slug: string; name: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={buttonSecondaryClass}
      onClick={async () => {
        const url = `${window.location.origin}/listing/${slug}`;
        if (navigator.share) {
          try {
            await navigator.share({ title: name, url });
            return;
          } catch {
            // Fall through to copy when share is dismissed.
          }
        }
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }}
    >
      {copied ? "Link copied" : "Share"}
    </button>
  );
}

function PurpleStars({ value }: { value: number }) {
  const filled = Math.round(value);
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          viewBox="0 0 20 20"
          className={`h-5 w-5 ${star <= filled ? "fill-pine" : "fill-[#d9d9de]"}`}
        >
          <path d="M10 1.6 12.5 7l5.9.6-4.5 3.9 1.4 5.8L10 14.6 4.7 17.3l1.4-5.8L1.6 7.6 7.5 7 10 1.6Z" />
        </svg>
      ))}
    </span>
  );
}

export function ReviewPanel({
  listingId,
  slug,
  name,
  authorName = "",
  average = 0,
  reviewCount = 0,
  existing,
}: {
  listingId: string;
  slug: string;
  name: string;
  authorName?: string;
  average?: number;
  reviewCount?: number;
  existing?: { rating: number; body: string } | null;
}) {
  const [state, action, pending] = useActionState(
    submitReview,
    initialActionState,
  );
  const [score, setScore] = useState(existing?.rating ?? 0);
  const [text, setText] = useState(existing?.body ?? "");
  const shown = reviewCount > 0 ? average : 0;
  const pointLabel = shown === 1 ? "point" : "points";
  const initial = authorName.trim().charAt(0).toUpperCase() || "U";

  return (
    <div>
      <div className="flex items-center gap-3 border-b border-[#ececec] pb-4">
        <PurpleStars value={shown} />
        <p className="text-sm text-[#3a3a3a]">
          {shown} {pointLabel} out of 5
        </p>
      </div>

      <form action={action} className="mt-6">
        <input type="hidden" name="listingId" value={listingId} />
        <input type="hidden" name="slug" value={slug} />
        <input type="hidden" name="rating" value={score || ""} />
        <h3 className="text-lg font-semibold text-ink">
          Would you recommend {name}? Leave a comment
        </h3>
        <div
          className="mt-3 flex gap-1"
          role="radiogroup"
          aria-label="Your rating"
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              aria-label={`${star} star${star === 1 ? "" : "s"}`}
              aria-pressed={score === star}
              onClick={() => setScore(star)}
              className="p-0.5"
            >
              <svg
                viewBox="0 0 20 20"
                className={`h-6 w-6 ${star <= score ? "fill-pine" : "fill-[#d5d5da]"}`}
              >
                <path d="M10 1.6 12.5 7l5.9.6-4.5 3.9 1.4 5.8L10 14.6 4.7 17.3l1.4-5.8L1.6 7.6 7.5 7 10 1.6Z" />
              </svg>
            </button>
          ))}
        </div>
        {state.fieldErrors?.rating ? (
          <p className="mt-2 text-sm text-rose">{state.fieldErrors.rating}</p>
        ) : null}
        {state.error ? (
          <div className="mt-3">
            <Notice tone="error">{state.error}</Notice>
          </div>
        ) : null}
        {state.success ? (
          <div className="mt-3">
            <Notice tone="success">{state.success}</Notice>
          </div>
        ) : null}
        <div className="mt-4 flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mist text-sm font-semibold text-pine">
            {initial}
          </span>
          <div className="relative min-w-0 flex-1">
            <textarea
              name="body"
              required
              minLength={10}
              maxLength={10000}
              rows={5}
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="What do you think?"
              className="w-full resize-y rounded-md border border-line bg-white px-3 py-3 pr-16 text-sm text-ink outline-none placeholder:text-slate-400 focus:border-pine"
            />
            <span className="pointer-events-none absolute bottom-2 right-3 text-xs text-[#a3a3aa]">
              {text.length}/10000
            </span>
          </div>
        </div>
        {state.fieldErrors?.body ? (
          <p className="mt-2 text-sm text-rose">{state.fieldErrors.body}</p>
        ) : null}
        <button
          type="submit"
          disabled={pending || score < 1}
          className="mt-4 rounded-md bg-pine px-5 py-2 text-sm font-semibold text-white hover:bg-pine-dark disabled:opacity-60"
        >
          {pending ? "Posting..." : "Post"}
        </button>
      </form>
    </div>
  );
}

export function ReportReview({
  listingId,
  reviewId,
  slug,
}: {
  listingId: string;
  reviewId: string;
  slug: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(
    submitReport,
    initialActionState,
  );
  if (!open) {
    return (
      <button
        type="button"
        className="text-xs font-semibold text-muted hover:text-ink"
        onClick={() => setOpen(true)}
      >
        Report
      </button>
    );
  }
  return (
    <form action={action} className="mt-3 space-y-2">
      <input type="hidden" name="listingId" value={listingId} />
      <input type="hidden" name="reviewId" value={reviewId} />
      <input type="hidden" name="slug" value={slug} />
      {state.success ? (
        <p className="text-xs text-pine">{state.success}</p>
      ) : null}
      {state.error ? <p className="text-xs text-rose">{state.error}</p> : null}
      <textarea
        name="reason"
        required
        minLength={10}
        rows={2}
        placeholder="Why should this review be reviewed?"
        className={inputClass}
      />
      <button className={buttonSecondaryClass} disabled={pending}>
        {pending ? "Sending..." : "Send report"}
      </button>
    </form>
  );
}

export function ClaimPanel({
  listingId,
  slug,
  signedIn,
}: {
  listingId: string;
  slug: string;
  signedIn: boolean;
}) {
  const [state, action, pending] = useActionState(
    submitClaim,
    initialActionState,
  );
  if (!signedIn)
    return (
      <p className="mt-3 text-sm text-muted">
        Log in to claim this listing. Claims are free.
      </p>
    );
  return (
    <form action={action} className="mt-4 space-y-3">
      <input type="hidden" name="listingId" value={listingId} />
      <input type="hidden" name="slug" value={slug} />
      {state.error ? <Notice tone="error">{state.error}</Notice> : null}
      {state.success ? <Notice tone="success">{state.success}</Notice> : null}
      <textarea
        name="message"
        required
        minLength={20}
        rows={3}
        placeholder="How do you represent this business?"
        className={inputClass}
      />
      <button className={buttonSecondaryClass} disabled={pending}>
        {pending ? "Sending..." : "Submit claim"}
      </button>
    </form>
  );
}
