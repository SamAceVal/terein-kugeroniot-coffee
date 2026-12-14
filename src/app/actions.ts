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

/* ---------- public feedback (held for moderation) ---------- */

const ROLES = ["FARMER", "CUSTOMER", "BUYER"] as const;
const blank = (v: unknown) => (v === "" || v == null ? undefined : v);

const ReviewInput = z.object({
  authorName: z.string().trim().min(2).max(80),
  role: z.enum(ROLES),
  county: z.preprocess(blank, z.string().trim().max(40).optional()),
  contact: z.preprocess(blank, z.string().trim().max(120).optional()),
  subject: z.enum(["SEEDLINGS", "FARMER_SUPPORT", "DELIVERY", "COFFEE", "GENERAL"]),
  rating: z.coerce.number().int().min(1).max(5),
  body: z.string().trim().min(10).max(2000),
  code: z.preprocess(blank, z.string().trim().toUpperCase().max(30).optional()),
  website: z.string().max(0).optional(), // honeypot: real people leave it empty
});

export type FeedbackState = { error?: string; done?: boolean };

export async function submitReview(_: FeedbackState, form: FormData): Promise<FeedbackState> {
  const p = ReviewInput.safeParse(Object.fromEntries(form));
  if (!p.success) {
    const f = p.error.issues[0]?.path[0];
    if (f === "website") return { done: true };
    return { error: f === "body" ? "Please write at least a sentence (10 characters or more)." : "Please fill in your name, who you are, a rating and your feedback." };
  }
  const { code, ...rest } = p.data;
  delete rest.website;
  const d = rest;
  const link: { batchId?: string; farmId?: string; lotId?: string } = {};
  if (code) {
    if (code.startsWith("BAT-")) link.batchId = (await db.seedlingBatch.findUnique({ where: { code } }))?.id;
    else if (code.startsWith("FRM-")) link.farmId = (await db.farm.findUnique({ where: { code } }))?.id;
    else if (code.startsWith("LOT-")) link.lotId = (await db.harvestLot.findUnique({ where: { code } }))?.id;
    if (!link.batchId && !link.farmId && !link.lotId) return { error: `We couldn't find the code ${code}. Leave it empty if you're not sure.` };
  }
  await db.review.create({ data: { ...d, ...link } });
  return { done: true };
}

const CommentInput = z.object({
  articleId: z.string().max(40),
  name: z.string().trim().min(2).max(80),
  role: z.preprocess(blank, z.enum(ROLES).optional()),
  body: z.string().trim().min(2).max(1500),
  website: z.string().max(0).optional(),
});

export async function submitComment(_: FeedbackState, form: FormData): Promise<FeedbackState> {
  const p = CommentInput.safeParse(Object.fromEntries(form));
  if (!p.success) return p.error.issues[0]?.path[0] === "website" ? { done: true } : { error: "Please add your name and a comment." };
  const d = { ...p.data };
  delete d.website;
  const article = await db.article.findFirst({ where: { id: d.articleId, published: true } });
  if (!article) return { error: "This article is no longer available." };
  await db.articleComment.create({ data: d });
  return { done: true };
}
