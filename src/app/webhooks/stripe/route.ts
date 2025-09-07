import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const sk = process.env.STRIPE_SECRET_KEY;
  const wh = process.env.STRIPE_WEBHOOK_SECRET;
  if (!sk || !wh) return NextResponse.json({ ok: true, note: "webhook non configuré" });

  const sig = req.headers.get("stripe-signature") || "";
  const raw = await req.text();

  const Stripe = (await import("stripe")).default;
  const stripe = new Stripe(sk, { apiVersion: "2024-06-20" as any });

  let event: any;
  try {
    event = stripe.webhooks.constructEvent(raw, sig, wh);
  } catch (e: any) {
    return new Response(`Webhook error: ${e.message}`, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const s = event.data.object;
    console.log("PAIEMENT OK:", {
      sessionId: s.id,
      amount_total: s.amount_total,
      currency: s.currency,
      shipping: s.shipping_details,
    });
    // TODO: enregistrer en BDD
  }

  return NextResponse.json({ received: true });
}
