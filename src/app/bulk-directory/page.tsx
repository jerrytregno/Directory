import type { Metadata } from "next";
import Link from "next/link";
import { Notice } from "@/components/Notice";
import { BulkDirectoryOrderForm } from "@/components/pricing/BulkDirectoryOrderForm";
import { getSession } from "@/lib/auth";
import { fulfillCheckoutSession } from "@/lib/payments";
import { bulkPlan } from "@/lib/pricing-plans";

export const metadata: Metadata = {
  title: "Get 500 Directory Submissions",
  description:
    "Get your website submitted to 500 directories across 500 different websites within 7 days.",
  alternates: { canonical: "/bulk-directory" },
};

export default async function BulkDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ paid?: string; canceled?: string; session_id?: string }>;
}) {
  const [session, params] = await Promise.all([getSession(), searchParams]);
  if (params.paid === "1" && params.session_id) {
    try {
      await fulfillCheckoutSession(params.session_id);
    } catch {
      // The webhook remains the source of truth if this confirmation lookup fails.
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <p className="text-sm font-semibold text-pine">
        <Link href="/pricing" className="hover:underline">
          Pricing
        </Link>
        <span className="text-muted"> / Bulk Directory Submission</span>
      </p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight">
        Get 500 Directory Submissions
      </h1>
      <p className="mt-3 text-base leading-7 text-muted">
        Submit your website to 500 directories across 500 websites within 7
        days.
      </p>
      <p className="mt-5 rounded-md border border-pine/25 bg-pine px-4 py-3 text-sm font-medium leading-6 text-white">
        Best suite for new startups ranging from 0 to 30 DR this will help you
        reach 40+ DR and get a minimum of 10000+ visitors and make AI engines
        cite you
      </p>

      {params.paid === "1" ? (
        <div className="mt-8">
          <Notice tone="success">
            Payment received. SaaSListingHub will confirm the order and start
            the directory submissions.
          </Notice>
        </div>
      ) : null}
      {params.canceled === "1" ? (
        <div className="mt-8">
          <Notice tone="info">
            Checkout was canceled. You can send the order again when you are
            ready.
          </Notice>
        </div>
      ) : null}

      <aside className="mt-8 rounded-md border border-line bg-white p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
          Selected plan
        </p>
        <h2 className="mt-2 text-xl font-semibold">{bulkPlan.name}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{bulkPlan.summary}</p>
        <p className="mt-4 font-serif text-3xl font-semibold text-ink">
          {bulkPlan.price}
        </p>
      </aside>

      <BulkDirectoryOrderForm
        defaultName={session?.name ?? ""}
        defaultEmail={session?.email ?? ""}
      />
    </div>
  );
}
