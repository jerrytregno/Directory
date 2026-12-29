import type { Metadata } from "next";
import { Notice } from "@/components/Notice";
import { PricingPlanButton } from "@/components/pricing/PricingPlanButton";
import { fulfillCheckoutSession } from "@/lib/payments";
import { buttonClass } from "@/lib/styles";
import { pricingPlans } from "@/lib/pricing-plans";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Choose a SaaSListingHub listing plan: Starter, Standard, or Bulk Directory Submission.",
  alternates: { canonical: "/pricing" },
};

const bulkBanner =
  "Best suite for new startups ranging from 0 to 30 DR this will help you reach 40+ DR and get a minimum of 10000+ visitors and make AI engines cite you";

function CheckIcon() {
  return (
    <span className="mt-px inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-pine text-white">
      <svg
        viewBox="0 0 16 16"
        className="h-2 w-2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        aria-hidden="true"
      >
        <path
          d="M3.5 8.2 6.4 11l6.1-6.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ paid?: string; canceled?: string; session_id?: string }>;
}) {
  const params = await searchParams;
  if (params.paid === "1" && params.session_id) {
    try {
      await fulfillCheckoutSession(params.session_id);
    } catch {
      // The webhook remains the source of truth if this confirmation lookup fails.
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-pine">
            Plans
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight">Pricing</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-5 text-muted">
            Choose a listing plan, or order bulk directory submissions for your
            website.
          </p>
        </div>
        <div className="w-full rounded-md border border-line bg-white px-3 py-2 sm:w-auto sm:min-w-[220px]">
          <p className="text-xs leading-5 text-muted">
            Questions about a plan? Contact
          </p>
          <a
            href="mailto:jerry@blazly.ai"
            className="inline-block text-xs font-semibold text-pine hover:underline"
          >
            jerry@blazly.ai
          </a>
        </div>
      </div>

      {params.paid === "1" ? (
        <div className="mt-4">
          <Notice tone="success">
            Payment received. SaaSListingHub will confirm the order and follow
            up with the next steps.
          </Notice>
        </div>
      ) : null}
      {params.canceled === "1" ? (
        <div className="mt-4">
          <Notice tone="info">
            Checkout was canceled. You can choose a plan again when you are
            ready.
          </Notice>
        </div>
      ) : null}

      <div className="mt-6 grid items-stretch gap-3 md:grid-cols-2 xl:grid-cols-3">
        {pricingPlans.map((plan) => (
          <article
            key={plan.id}
            className={`flex min-h-full flex-col rounded-md border bg-white ${
              plan.highlighted ? "border-pine" : "border-line"
            }`}
          >
            <div className="border-b border-line bg-mist/60 px-3 pb-2.5 pt-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-pine">
                  {plan.name}
                </span>
                {plan.badge ? (
                  <span className="rounded-md bg-pine px-1.5 py-0.5 text-[11px] font-semibold text-white">
                    {plan.badge}
                  </span>
                ) : null}
              </div>
              <p className="mt-2 font-serif text-2xl font-semibold tracking-tight text-ink">
                {plan.price}
              </p>
              <p className="mt-0.5 text-xs leading-4 text-muted">{plan.summary}</p>
            </div>
            <div className="flex flex-1 flex-col px-3 pb-3 pt-2.5">
              {plan.id === "bulk" ? (
                <p className="mb-2 rounded-md border border-pine/25 bg-pine px-2.5 py-2 text-[11px] font-medium leading-4 text-white">
                  {bulkBanner}
                </p>
              ) : null}
              <ul className="flex flex-1 flex-col gap-1">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-1.5 text-xs leading-4 text-ink"
                  >
                    <CheckIcon />
                    <span className="min-w-0 break-words">{feature}</span>
                  </li>
                ))}
              </ul>
              <PricingPlanButton
                planId={plan.id}
                label={plan.cta}
                className={`${buttonClass} h-8 w-full px-3 py-1.5 text-xs`}
              />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
