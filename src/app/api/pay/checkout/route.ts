import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const title = body?.title || "Commande Rafik";
  const price = Number(body?.price || 0);
  const currency = (body?.currency || "mad").toLowerCase();
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  const sk = process.env.STRIPE_SECRET_KEY;

  if (!sk) {
    return NextResponse.json({
      mode: "cod",
      orderId: randomUUID(),
      message: "Paiement à la livraison: nous vous recontacterons pour l'adresse."
    });
  }

  const Stripe = (await import("stripe")).default;
  const stripe = new Stripe(sk, { apiVersion: "2024-06-20" as any });

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [{
      price_data: {
        currency,
        product_data: { name: title },
        unit_amount: Math.round(price * 100),
      },
      quantity: 1,
    }],
    success_url: `${baseUrl}/achats?ok=1&sid={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/achats?cancel=1`,
    shipping_address_collection: { allowed_countries: ["MA","FR"] },
  });

  return NextResponse.json({ mode: "card", url: session.url, sessionId: session.id });
}
