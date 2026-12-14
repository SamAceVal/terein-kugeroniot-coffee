import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { kes } from "@/lib/format";
import { ClearCart } from "./clear-cart";

const STATUS: Record<string, string> = {
  PENDING_PAYMENT: "Waiting for payment", PAID: "Paid", FAILED: "Payment failed", READY: "Ready for collection", DELIVERED: "Delivered", CANCELLED: "Cancelled",
};

async function Order({ params }: { params: Promise<{ ref: string }> }) {
  await connection();
  const ref = decodeURIComponent((await params).ref);
  const o = await db.order.findUnique({
    where: { ref },
    include: { items: { include: { batch: { include: { variety: true } } } }, payments: { orderBy: { createdAt: "desc" }, take: 1 }, farm: true },
  });
  if (!o) notFound();
  const p = o.payments[0];
  return (
    <div className="wrap narrow">
      <ClearCart />
      <h1>Order {o.ref}</h1>
      <p><span className="tag">{STATUS[o.status]}</span></p>
      {o.method === "MPESA" && p?.status === "PENDING" && (
        <div className="ok">
          {p.resultDesc?.startsWith("Demo mode") ? "Demo mode: M-Pesa is not set up yet, so no payment prompt was sent." : `Check your phone for an M-Pesa prompt for ${kes(o.totalKes)} and enter your PIN. Refresh this page after paying.`}
        </div>
      )}
      {p?.status === "FAILED" && <div className="err">The M-Pesa payment did not go through. Please call us or place the order again.</div>}
      {p?.receipt && <p>M-Pesa receipt {p.receipt}</p>}
      {o.method === "BANK_TRANSFER" && <div className="ok">We will send bank details by SMS. Use {o.ref} as the reference.</div>}
      {o.method === "PAY_ON_COLLECTION" && <div className="ok">Pay when you collect at the nursery. Bring this order number: {o.ref}.</div>}

      <h3 style={{ marginTop: 24 }}>Batch tags on your seedlings</h3>
      {o.items.map((i) => (
        <div className="cline" key={i.id}><span>{i.quantity.toLocaleString("en-KE")} × {i.batch.variety.name}<br /><small className="sample">{i.batch.code}</small></span><span>{kes(i.quantity * i.priceKes)}</span></div>
      ))}
      <div className="cline"><span>Delivery to {o.county}</span><span>{o.deliveryKes ? kes(o.deliveryKes) : "Free"}</span></div>
      <div className="cline"><b>Total</b><b>{kes(o.totalKes)}</b></div>
      <p>{o.farm ? `These batches will be linked to ${o.farm.name} (${o.farm.code}).` : "Register your farm to link these batches to your future harvests."}</p>
    </div>
  );
}

export default function Page({ params }: { params: Promise<{ ref: string }> }) {
  return <div className="band"><Suspense fallback={<p>Loading order…</p>}><Order params={params} /></Suspense></div>;
}
