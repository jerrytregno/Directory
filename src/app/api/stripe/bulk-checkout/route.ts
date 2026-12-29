import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { bulkPlan } from "@/lib/pricing-plans";
import { checkoutOrigin, getStripe } from "@/lib/stripe";

function fieldErrors(input: { name: string; email: string; websiteUrl: string }) {
  const errors: Record<string, string> = {};
  if (input.name.trim().length < 2) errors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  try {
    const url = new URL(input.websiteUrl.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      errors.websiteUrl = "Enter a website URL that starts with http:// or https://.";
    }
  } catch {
    errors.websiteUrl = "Enter a website URL that starts with http:// or https://.";
  }
  return errors;
}

export async function POST(request: Request) {
  let name = "";
  let email = "";
  let websiteUrl = "";
  try {
    const body = (await request.json()) as {
      name?: unknown;
      email?: unknown;
      websiteUrl?: unknown;
    };
    name = typeof body.name === "string" ? body.name : "";
    email = typeof body.email === "string" ? body.email : "";
    websiteUrl = typeof body.websiteUrl === "string" ? body.websiteUrl : "";
  } catch {
    return NextResponse.json({ error: "Enter the order details to continue." }, { status: 400 });
  }

  const errors = fieldErrors({ name, email, websiteUrl });
  if (Object.keys(errors).length > 0) {
    return NextResponse.json(
      { error: "Check the highlighted fields.", fieldErrors: errors },
      { status: 400 },
    );
  }

  const session = await getSession();

  try {
    const stripe = getStripe();
    const origin = checkoutOrigin(request);
    const checkout = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: email.trim(),
      client_reference_id: session?.id,
      success_url: `${origin}/bulk-directory?paid=1&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/bulk-directory?canceled=1`,
      metadata: {
        planId: bulkPlan.id,
        planName: bulkPlan.name,
        userId: session?.id ?? "",
        customerName: name.trim(),
        websiteUrl: websiteUrl.trim(),
        listingCredits: "0",
      },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: bulkPlan.amountCents,
            product_data: {
              name: bulkPlan.name,
              description: bulkPlan.summary,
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
