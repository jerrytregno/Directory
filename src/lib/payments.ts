import type Stripe from "stripe";
import { getAdminDb } from "@/lib/firebase-admin";
import { bulkPlan, getPaidPlan } from "@/lib/pricing-plans";
import { getStripe } from "@/lib/stripe";

const LISTING_PLAN_IDS = new Set(["standard", "featured", "agency"]);

export type PaidListingPayment = {
  id: string;
  userId: string;
  customerEmail: string;
  planId: string;
  listingCredits: number;
  createdAt: Date;
};

function asDate(value: unknown) {
  if (value instanceof Date) return value;
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    return value.toDate();
  }
  return new Date(0);
}

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

function creditsOf(value: unknown, fallback = 1) {
  const credits = typeof value === "number" ? value : Number(value);
  return Number.isFinite(credits) && credits > 0 ? credits : fallback;
}

function planFromId(planId: string) {
  if (planId === bulkPlan.id) return bulkPlan;
  return getPaidPlan(planId);
}

export async function recordCheckout(
  session: Stripe.Checkout.Session,
  paymentStatus: string,
) {
  const planId = session.metadata?.planId ?? "";
  const plan = planFromId(planId);
  const listingCredits = Number(
    session.metadata?.listingCredits ?? plan?.listingCredits ?? 0,
  );
  const now = new Date();
  const db = getAdminDb();

  await db
    .collection("payments")
    .doc(session.id)
    .set(
      {
        userId: session.metadata?.userId || session.client_reference_id || "",
        planId,
        planName: session.metadata?.planName || plan?.name || "",
        amount: plan?.amount ?? (session.amount_total ?? 0) / 100,
        amountCents: session.amount_total ?? plan?.amountCents ?? 0,
        currency: session.currency ?? "usd",
        stripeSessionId: session.id,
        listingCredits,
        remainingCredits: paymentStatus === "paid" ? listingCredits : 0,
        customerName: session.metadata?.customerName ?? "",
        customerEmail:
          session.customer_details?.email || session.customer_email || "",
        websiteUrl: session.metadata?.websiteUrl ?? "",
        paymentStatus,
        createdAt: now,
        updatedAt: now,
      },
      { merge: true },
    );
}

export async function fulfillCheckoutSession(sessionId: string) {
  if (!sessionId.startsWith("cs_")) return;
  const session = await getStripe().checkout.sessions.retrieve(sessionId);
  if (session.payment_status === "paid") {
    await recordCheckout(session, "paid");
  }
}

function paymentFromDoc(
  id: string,
  data: Record<string, unknown>,
): PaidListingPayment | null {
  if (data.paymentStatus !== "paid") return null;
  const planId = text(data.planId);
  if (!LISTING_PLAN_IDS.has(planId)) return null;
  return {
    id,
    userId: text(data.userId),
    customerEmail: text(data.customerEmail).toLowerCase(),
    planId,
    listingCredits: creditsOf(data.listingCredits),
    createdAt: asDate(data.createdAt),
  };
}

function paymentFromSession(
  session: Stripe.Checkout.Session,
): PaidListingPayment | null {
  if (session.payment_status !== "paid") return null;
  const planId = session.metadata?.planId ?? "";
  if (!LISTING_PLAN_IDS.has(planId)) return null;
  return {
    id: session.id,
    userId: session.metadata?.userId || session.client_reference_id || "",
    customerEmail: (
      session.customer_details?.email ||
      session.customer_email ||
      ""
    ).toLowerCase(),
    planId,
    listingCredits: creditsOf(session.metadata?.listingCredits),
    createdAt: new Date(session.created * 1000),
  };
}

export async function loadPaidListingPayments() {
  const byId = new Map<string, PaidListingPayment>();

  try {
    const snap = await getAdminDb().collection("payments").get();
    for (const doc of snap.docs) {
      const payment = paymentFromDoc(doc.id, doc.data());
      if (payment) byId.set(payment.id, payment);
    }
  } catch (error) {
    console.error(
      "payments load failed",
      error instanceof Error ? error.message : "unknown",
    );
  }

  try {
    const stripe = getStripe();
    let startingAfter: string | undefined;
    for (let pageIndex = 0; pageIndex < 5; pageIndex += 1) {
      const page = await stripe.checkout.sessions.list({
        limit: 100,
        status: "complete",
        starting_after: startingAfter,
      });
      for (const session of page.data) {
        if (byId.has(session.id)) continue;
        const payment = paymentFromSession(session);
        if (payment) byId.set(payment.id, payment);
      }
      if (!page.has_more || page.data.length === 0) break;
      startingAfter = page.data[page.data.length - 1]?.id;
    }
  } catch (error) {
    console.error(
      "stripe payments load failed",
      error instanceof Error ? error.message : "unknown",
    );
  }

  return [...byId.values()];
}

export function paidListingIds(
  listings: {
    id: string;
    createdAt: Date;
    user: { id: string; email: string };
  }[],
  payments: PaidListingPayment[],
) {
  const paid = new Set<string>();
  const creditsByUser = new Map<string, number>();
  const creditsByEmail = new Map<string, number>();
  const paidAtByUser = new Map<string, Date>();
  const paidAtByEmail = new Map<string, Date>();

  for (const payment of payments) {
    if (payment.userId) {
      creditsByUser.set(
        payment.userId,
        (creditsByUser.get(payment.userId) ?? 0) + payment.listingCredits,
      );
      const previous = paidAtByUser.get(payment.userId);
      if (!previous || payment.createdAt < previous) {
        paidAtByUser.set(payment.userId, payment.createdAt);
      }
    }
    if (payment.customerEmail) {
      creditsByEmail.set(
        payment.customerEmail,
        (creditsByEmail.get(payment.customerEmail) ?? 0) + payment.listingCredits,
      );
      const previous = paidAtByEmail.get(payment.customerEmail);
      if (!previous || payment.createdAt < previous) {
        paidAtByEmail.set(payment.customerEmail, payment.createdAt);
      }
    }
  }

  const groups = new Map<string, typeof listings>();
  for (const listing of listings) {
    const key = listing.user.id || listing.user.email.toLowerCase();
    const group = groups.get(key) ?? [];
    group.push(listing);
    groups.set(key, group);
  }

  for (const group of groups.values()) {
    const sample = group[0];
    if (!sample) continue;
    const email = sample.user.email.toLowerCase();
    let remaining = creditsByUser.get(sample.user.id) ?? 0;
    if (remaining <= 0) remaining = creditsByEmail.get(email) ?? 0;
    if (remaining <= 0) continue;

    const paidAt =
      paidAtByUser.get(sample.user.id) ?? paidAtByEmail.get(email) ?? new Date(0);
    const after = group
      .filter((listing) => listing.createdAt >= paidAt)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    const before = group
      .filter((listing) => listing.createdAt < paidAt)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    for (const listing of [...after, ...before]) {
      if (remaining <= 0) break;
      paid.add(listing.id);
      remaining -= 1;
    }
  }

  return paid;
}
