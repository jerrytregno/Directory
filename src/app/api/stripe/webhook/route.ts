import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getAdminDb } from "@/lib/firebase-admin";
import { bulkPlan, getPaidPlan } from "@/lib/pricing-plans";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

function amountFromPlan(planId: string) {
  if (planId === bulkPlan.id) return bulkPlan;
  return getPaidPlan(planId);
}

async function recordCheckout(session: Stripe.Checkout.Session, paymentStatus: string) {
  const planId = session.metadata?.planId ?? "";
  const plan = amountFromPlan(planId);
  const listingCredits = Number(session.metadata?.listingCredits ?? plan?.listingCredits ?? 0);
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
        customerEmail: session.customer_details?.email || session.customer_email || "",
        websiteUrl: session.metadata?.websiteUrl ?? "",
        paymentStatus,
        createdAt: now,
        updatedAt: now,
      },
      { merge: true },
    );
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!signature || !secret) {
    return NextResponse.json({ error: "Webhook is not configured." }, { status: 400 });
  }

  const raw = await request.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(raw, signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  const db = getAdminDb();
  const seen = await db.collection("stripeEvents").doc(event.id).get();
  if (seen.exists) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    await recordCheckout(session, session.payment_status === "paid" ? "paid" : "pending");
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    await recordCheckout(session, "cancelled");
  }

  await db.collection("stripeEvents").doc(event.id).set({
    type: event.type,
    sessionId:
      event.data.object && typeof event.data.object === "object" && "id" in event.data.object
        ? String(event.data.object.id)
        : "",
    processedAt: new Date(),
  });

  return NextResponse.json({ received: true });
}
