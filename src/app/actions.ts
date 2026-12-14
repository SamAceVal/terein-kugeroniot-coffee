"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { normalisePhone } from "@/lib/format";
import { stkPush } from "@/lib/mpesa";

const FREE_DELIVERY_FROM = 50_000;
const DELIVERY_FEE = 2_500;

const Checkout = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string(),
  county: z.string().trim().min(2).max(40),
  method: z.enum(["MPESA", "BANK_TRANSFER", "PAY_ON_COLLECTION"]),
  farm: z.string().trim().max(20).optional(),
  items: z.array(z.object({ code: z.string().max(30), qty: z.number().int().min(1).max(100_000) })).min(1).max(20),
});

export type CheckoutState = { error?: string };

export async function placeOrder(_: CheckoutState, form: FormData): Promise<CheckoutState> {
  let items: unknown;
  try { items = JSON.parse(String(form.get("items") ?? "[]")); } catch { return { error: "Your cart could not be read." }; }
  const parsed = Checkout.safeParse({
    name: form.get("name"), phone: form.get("phone"), county: form.get("county"),
    method: form.get("method"), farm: form.get("farm") || undefined, items,
  });
  if (!parsed.success) return { error: "Please check your details and cart." };
  const input = parsed.data;
  const phone = normalisePhone(input.phone);
  if (!phone) return { error: "Enter a Safaricom number such as 0712 345 678." };

  const batches = await db.seedlingBatch.findMany({ where: { code: { in: input.items.map((i) => i.code) } } });
  const lines = input.items.map((i) => ({ ...i, batch: batches.find((b) => b.code === i.code) }));
  if (lines.some((l) => !l.batch)) return { error: "A seedling in your cart is no longer available." };
  const short = lines.find((l) => l.qty > l.batch!.stock);
  if (short) return { error: `Only ${short.batch!.stock.toLocaleString()} seedlings left in ${short.code}.` };

  const farm = input.farm ? await db.farm.findUnique({ where: { code: input.farm.toUpperCase() } }) : null;
  const subtotal = lines.reduce((a, l) => a + l.qty * l.batch!.priceKes, 0);
  const delivery = subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  const ref = "TK-" + Math.floor(10000 + Math.random() * 90000);

  const order = await db.$transaction(async (tx) => {
    for (const l of lines) {
      const r = await tx.seedlingBatch.updateMany({ where: { id: l.batch!.id, stock: { gte: l.qty } }, data: { stock: { decrement: l.qty } } });
      if (r.count !== 1) throw new Error("Out of stock");
    }
    return tx.order.create({
      data: {
        ref, customerName: input.name, phone, county: input.county, farmId: farm?.id, method: input.method,
        subtotalKes: subtotal, deliveryKes: delivery, totalKes: subtotal + delivery,
        items: { create: lines.map((l) => ({ batchId: l.batch!.id, quantity: l.qty, priceKes: l.batch!.priceKes })) },
      },
    });
  }).catch(() => null);
  if (!order) return { error: "Stock changed while you were ordering. Please try again." };

  if (input.method === "MPESA") {
    try {
      const stk = await stkPush({ phone, amount: order.totalKes, reference: order.ref, description: "Seedlings" });
      await db.payment.create({
        data: { orderId: order.id, method: "MPESA", amountKes: order.totalKes, merchantRequestId: stk.merchantRequestId, checkoutRequestId: stk.checkoutRequestId, resultDesc: stk.demo ? "Demo mode: no request sent to M-Pesa" : null },
      });
    } catch (e) {
      await db.payment.create({ data: { orderId: order.id, method: "MPESA", amountKes: order.totalKes, status: "FAILED", resultDesc: String(e).slice(0, 200) } });
    }
  }
  redirect(`/orders/${order.ref}`);
}

const Sample = z.object({
  lot: z.string().max(30), company: z.string().trim().min(2).max(100), email: z.email().max(120),
  destination: z.string().max(40), kind: z.enum(["sample", "reserve"]), kg: z.coerce.number().int().min(1).max(100_000),
});

export type SampleState = { error?: string; done?: boolean };

export async function requestSample(_: SampleState, form: FormData): Promise<SampleState> {
  const p = Sample.safeParse(Object.fromEntries(form));
  if (!p.success) return { error: "Please fill in every field with a valid email." };
  const lot = await db.harvestLot.findUnique({ where: { code: p.data.lot } });
  if (!lot) return { error: "That lot is no longer listed." };
  await db.sampleRequest.create({ data: { lotId: lot.id, company: p.data.company, email: p.data.email, destination: p.data.destination, kind: p.data.kind, kg: p.data.kg } });
  return { done: true };
}
