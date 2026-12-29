import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getPaidPlan, isPaidPlanId } from "@/lib/pricing-plans";
import { checkoutOrigin, getStripe } from "@/lib/stripe";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in to choose a paid plan." }, { status: 401 });
  }

  let planId = "";
  try {
    const body = (await request.json()) as { planId?: unknown };
    planId = typeof body.planId === "string" ? body.planId : "";
  } catch {
    return NextResponse.json({ error: "Choose a plan to continue." }, { status: 400 });
  }

  if (!isPaidPlanId(planId)) {
    return NextResponse.json({ error: "Choose a paid listing plan." }, { status: 400 });
  }

  const plan = getPaidPlan(planId);
  if (!plan) {
    return NextResponse.json({ error: "That plan is not available." }, { status: 400 });
  }

  try {
    const stripe = getStripe();
    const origin = checkoutOrigin(request);
    const checkout = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: session.email,
      client_reference_id: session.id,
      success_url: `${origin}/pricing?paid=1&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/pricing?canceled=1`,
      metadata: {
        planId: plan.id,
        planName: plan.name,
        userId: session.id,
        listingCredits: String(plan.listingCredits),
      },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: plan.amountCents,
            product_data: {
              name: `${plan.name} listing plan`,
              description: plan.summary,
            },
          },
        },
      ],
    });

    if (!checkout.url) {
      return NextResponse.json(
        { error: "Checkout could not be started. Try again." },
        { status: 500 },
      );
    }

    return NextResponse.json({ url: checkout.url });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Checkout could not be started. Try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
