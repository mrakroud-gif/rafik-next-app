"use client";
export default function PayTestButton(){
  async function pay() {
    const r = await fetch("/api/pay/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "iPhone 13", price: 5000, currency: "mad" })
    });
    const j = await r.json();
    if (j.mode === "card" && j.url) window.location.href = j.url;
    else alert(j.message || "Paiement à la livraison activé.");
  }
  return <button onClick={pay} className="btn btn-primary">Payer cet article</button>;
}
