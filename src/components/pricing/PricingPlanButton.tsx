"use client";

import Link from "next/link";
import { useState } from "react";

export function PricingPlanButton({
  planId,
  label,
  className,
}: {
  planId: string;
  label: string;
  className: string;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  if (planId === "free") {
    return (
      <Link href="/submit" className={`mt-3 ${className}`}>
        {label}
      </Link>
    );
  }

  if (planId === "bulk") {
    return (
      <Link href="/bulk-directory" className={`mt-3 ${className}`}>
        {label}
      </Link>
    );
  }

  return (
    <div className="mt-3">
      <button
        type="button"
        className={`${className} w-full`}
        disabled={pending}
        onClick={async () => {
          if (pending) return;
          setPending(true);
          setError("");
          try {
            const response = await fetch("/api/stripe/checkout", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ planId }),
            });
            const payload = (await response.json().catch(() => null)) as
              | { url?: string; error?: string }
              | null;
            if (response.status === 401) {
              window.location.href = `/signup?next=${encodeURIComponent("/pricing")}`;
              return;
            }
            if (!response.ok || !payload?.url) {
              throw new Error(payload?.error || "Checkout could not be started. Try again.");
            }
            window.location.href = payload.url;
          } catch (caught) {
            setPending(false);
            setError(
              caught instanceof Error
                ? caught.message
                : "Checkout could not be started. Try again.",
            );
          }
        }}
      >
        {pending ? "Redirecting to payment..." : label}
      </button>
      {error ? <p className="mt-2 text-sm text-rose">{error}</p> : null}
    </div>
  );
}
