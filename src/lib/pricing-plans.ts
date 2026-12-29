export const PAID_PLAN_IDS = ["standard"] as const;
export const BULK_PLAN_ID = "bulk";

export type PaidPlanId = (typeof PAID_PLAN_IDS)[number];
export type CheckoutPlanId = PaidPlanId | typeof BULK_PLAN_ID;

export type PricingPlan = {
  id: "free" | PaidPlanId | typeof BULK_PLAN_ID;
  name: string;
  price: string;
  amount: number;
  amountCents: number;
  summary: string;
  badge?: string;
  highlighted?: boolean;
  listingCredits: number;
  features: string[];
  cta: string;
};

export const listingPlans: PricingPlan[] = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    amount: 0,
    amountCents: 0,
    summary: "One listing",
    listingCredits: 0,
    cta: "Submit for free",
    features: [
      "Free product submission",
      "Nofollow backlink",
      "Permanent product listing",
      "Dedicated product profile page",
      "Product description and feature showcase",
      "Category-based product discovery",
      "Standard review process",
      "2–4 week review queue",
    ],
  },
  {
    id: "standard",
    name: "Standard",
    price: "$19",
    amount: 19,
    amountCents: 1900,
    summary: "One listing",
    listingCredits: 1,
    cta: "Choose Standard",
    features: [
      "Do follow backlinks from 72 DR website",
      "Permanent product listing",
      "Dedicated product profile page",
      "Search engine-friendly listing",
      "Product description and feature showcase",
      "Category-based product discovery",
      "Standard listing approval",
      "Improved online brand visibility",
    ],
  },
];

export const bulkPlan: PricingPlan = {
  id: "bulk",
  name: "Bulk Directory Submission",
  price: "$499",
  amount: 499,
  amountCents: 49900,
  summary:
    "Get your website submitted to 500 directories across 500 different websites within 7 days.",
  badge: "Popular",
  highlighted: true,
  listingCredits: 0,
  cta: "Get Started",
  features: [
    "500 directory submissions",
    "Submission across 500 different websites",
    "Completion within 7 days",
    "Manual directory submission process",
    "Submission status tracking",
    "Order confirmation after successful payment",
  ],
};

export const pricingPlans = [...listingPlans, bulkPlan];

export function isPaidPlanId(value: unknown): value is PaidPlanId {
  return PAID_PLAN_IDS.includes(value as PaidPlanId);
}

export function getPaidPlan(planId: string) {
  return listingPlans.find((plan) => plan.id === planId && plan.amountCents > 0) ?? null;
}
