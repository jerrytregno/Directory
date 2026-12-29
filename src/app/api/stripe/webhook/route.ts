import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getAdminDb } from "@/lib/firebase-admin";
import { recordCheckout } from "@/lib/payments";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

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

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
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
