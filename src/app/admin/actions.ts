"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { endSession, passwordMatches, requireStaff, startSession } from "@/lib/session";
import { kenyaDate, nextBatchCode, nextFarmCode, nextLotCode } from "@/lib/codes";
import { normalisePhone } from "@/lib/format";
import { isPhoto } from "@/lib/photos";

const back = (path: string, kind: "ok" | "error", msg: string): never =>
  redirect(`${path}?${kind}=${encodeURIComponent(msg)}`);

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date").transform(kenyaDate);
const int = (min = 0, max = 10_000_000) => z.coerce.number().int().min(min).max(max);
const text = (max = 120) => z.string().trim().min(1).max(max);
const optional = <T extends z.ZodTypeAny>(s: T) => z.preprocess((v) => (v === "" || v == null ? undefined : v), s.optional());

function parse<T extends z.ZodTypeAny>(schema: T, form: FormData, path: string): z.infer<T> {
  const raw: Record<string, unknown> = {};
  for (const [k, v] of form) {
    if (k.startsWith("$")) continue;
    raw[k] = k in raw ? ([] as unknown[]).concat(raw[k], v) : v;
  }
  const r = schema.safeParse(raw);
  if (!r.success) {
    const i = r.error.issues[0];
    return back(path, "error", `${i.path.join(".") || "Form"}: ${i.message}`);
  }
  return r.data as z.infer<T>;
}

/* ---------- session ---------- */

export async function login(form: FormData) {
  if (!passwordMatches(String(form.get("password") ?? ""))) back("/admin/login", "error", "Wrong password");
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

/* ---------- seedling batches ---------- */

export async function createBatch(form: FormData) {
  await requireStaff();
  const d = parse(z.object({
    varietyId: text(40), sownOn: date, quantity: int(1), priceKes: int(1, 100_000), ageMonths: int(0, 60),
    nursery: text(), motherSource: text(),
  }), form, "/admin/batches");
  const variety = await db.variety.findUnique({ where: { id: d.varietyId } });
  if (!variety) back("/admin/batches", "error", "Unknown variety");
  const code = await nextBatchCode(variety!.name, d.sownOn);
  await db.seedlingBatch.create({ data: { ...d, code, stock: d.quantity } });
  revalidatePath("/", "layout");
  back("/admin/batches", "ok", `Created batch ${code}`);
}

export async function updateBatch(form: FormData) {
  await requireStaff();
  const d = parse(z.object({ id: text(40), stock: int(0), priceKes: int(1, 100_000), ageMonths: int(0, 60) }), form, "/admin/batches");
  const b = await db.seedlingBatch.update({ where: { id: d.id }, data: { stock: d.stock, priceKes: d.priceKes, ageMonths: d.ageMonths } });
  revalidatePath("/", "layout");
  back("/admin/batches", "ok", `Updated ${b.code}`);
}

/* ---------- farms and plantings ---------- */

export async function createFarm(form: FormData) {
  await requireStaff();
  const d = parse(z.object({
    name: text(), farmerName: text(), phone: optional(z.string().max(20)), county: text(40),
    altitudeM: int(0, 4000), hectares: z.coerce.number().min(0).max(10_000), trees: int(0),
    latitude: optional(z.coerce.number().min(-5).max(5)), longitude: optional(z.coerce.number().min(33).max(42)),
  }), form, "/admin/farms");
  const phone = d.phone ? normalisePhone(d.phone) : null;
  if (d.phone && !phone) back("/admin/farms", "error", "phone: enter a Kenyan mobile number");
  const code = await nextFarmCode(d.county);
  await db.farm.create({ data: { ...d, phone, code } });
  revalidatePath("/", "layout");
  back("/admin/farms", "ok", `Registered ${d.name} as ${code}`);
}

export async function recordPlanting(form: FormData) {
  await requireStaff();
  const d = parse(z.object({ farmId: text(40), batchId: text(40), quantity: int(1), plantedOn: date }), form, "/admin/farms");
  await db.farmPlanting.upsert({
    where: { farmId_batchId: { farmId: d.farmId, batchId: d.batchId } },
    create: d,
    update: { quantity: { increment: d.quantity } },
  });
  revalidatePath("/", "layout");
  back("/admin/farms", "ok", `Recorded ${d.quantity.toLocaleString("en-KE")} seedlings planted`);
}

/* ---------- harvest lots ---------- */

export async function createLot(form: FormData) {
  await requireStaff();
  const d = parse(z.object({
    farmId: text(40), batchIds: z.union([text(40), z.array(text(40))]).transform((v) => [v].flat()),
    harvest: text(60), harvestedOn: date, process: text(40), station: text(), grade: text(10),
    cupScore: optional(z.coerce.number().min(0).max(100)), greenKg: int(1), market: z.enum(["LOCAL", "EXPORT"]),
  }), form, "/admin/lots");
  const farm = await db.farm.findUnique({ where: { id: d.farmId }, include: { plantings: true } });
  if (!farm) back("/admin/lots", "error", "Unknown farm");
  const planted = new Set(farm!.plantings.map((p) => p.batchId));
  if (d.batchIds.some((b) => !planted.has(b))) back("/admin/lots", "error", `Pick only batches planted on ${farm!.name}`);
  const code = await nextLotCode(farm!.county, d.harvestedOn);
  const { batchIds, ...data } = d;
  await db.harvestLot.create({ data: { ...data, code, availableKg: d.greenKg, batches: { create: batchIds.map((batchId) => ({ batchId })) } } });
  revalidatePath("/", "layout");
  back("/admin/lots", "ok", `Created lot ${code}`);
}

/* ---------- sales ---------- */

export async function recordSale(form: FormData) {
  await requireStaff();
  const d = parse(z.object({
    lotId: text(40), buyerId: optional(text(40)),
    buyerName: optional(text()), buyerCountry: optional(text(60)),
    kg: int(1), soldOn: date, market: z.enum(["LOCAL", "EXPORT"]),
  }), form, "/admin/sales");
  if (!d.buyerId && !(d.buyerName && d.buyerCountry)) back("/admin/sales", "error", "Pick a buyer or enter a new buyer's name and country");

  const ok = await db.$transaction(async (tx) => {
    const r = await tx.harvestLot.updateMany({ where: { id: d.lotId, availableKg: { gte: d.kg } }, data: { availableKg: { decrement: d.kg } } });
    if (r.count !== 1) return false;
    const buyerId = d.buyerId ?? (await tx.buyer.create({ data: { name: d.buyerName!, country: d.buyerCountry!, market: d.market } })).id;
    await tx.sale.create({ data: { lotId: d.lotId, buyerId, kg: d.kg, soldOn: d.soldOn, market: d.market } });
    return true;
  });
  if (!ok) back("/admin/sales", "error", "The lot doesn't have that much coffee left");
  revalidatePath("/", "layout");
  back("/admin/sales", "ok", `Recorded sale of ${d.kg.toLocaleString("en-KE")} kg`);
}

/* ---------- orders ---------- */

const STATUSES = ["PENDING_PAYMENT", "PAID", "READY", "DELIVERED", "CANCELLED"] as const;

export async function setOrderStatus(form: FormData) {
  await requireStaff();
  const d = parse(z.object({ orderId: text(40), status: z.enum(STATUSES) }), form, "/admin/orders");
  const order = await db.order.findUnique({ where: { id: d.orderId }, include: { items: true } });
  if (!order) back("/admin/orders", "error", "Order not found");
  const o = order!;
  if (o.status === "DELIVERED" || o.status === "CANCELLED") back("/admin/orders", "error", `${o.ref} is already ${o.status.toLowerCase()}`);

  await db.$transaction(async (tx) => {
    await tx.order.update({ where: { id: o.id }, data: { status: d.status } });
    if (d.status === "CANCELLED") {
      // Put the seedlings back in stock.
      for (const i of o.items) await tx.seedlingBatch.update({ where: { id: i.batchId }, data: { stock: { increment: i.quantity } } });
    }
    if (d.status === "DELIVERED" && o.farmId) {
      // Delivered seedlings become plantings on the customer's farm: this is the batch -> farm link.
      for (const i of o.items) {
        await tx.farmPlanting.upsert({
          where: { farmId_batchId: { farmId: o.farmId, batchId: i.batchId } },
          create: { farmId: o.farmId, batchId: i.batchId, quantity: i.quantity, plantedOn: new Date() },
          update: { quantity: { increment: i.quantity } },
        });
      }
    }
  });
  revalidatePath("/", "layout");
  back("/admin/orders", "ok", `${o.ref} marked ${d.status.replace("_", " ").toLowerCase()}`);
}

export async function linkOrderFarm(form: FormData) {
  await requireStaff();
  const d = parse(z.object({ orderId: text(40), farmId: text(40) }), form, "/admin/orders");
  const o = await db.order.update({ where: { id: d.orderId }, data: { farmId: d.farmId } });
  back("/admin/orders", "ok", `Linked ${o.ref} to a farm`);
}

/* ---------- moderation ---------- */

export async function moderateReview(form: FormData) {
  await requireStaff();
  const d = parse(z.object({
    id: text(40), action: z.enum(["approve", "reject", "feature", "unfeature", "reply"]),
    staffReply: optional(z.string().trim().max(1000)),
  }), form, "/admin/feedback");
  const data =
    d.action === "approve" ? { status: "APPROVED" as const } :
    d.action === "reject" ? { status: "REJECTED" as const, featured: false } :
    d.action === "feature" ? { status: "APPROVED" as const, featured: true } :
    d.action === "unfeature" ? { featured: false } :
    { staffReply: d.staffReply ?? null };
  await db.review.update({ where: { id: d.id }, data });
  revalidatePath("/", "layout");
  back("/admin/feedback", "ok", d.action === "reply" ? "Reply saved" : `Review ${d.action}d`);
}

export async function moderateComment(form: FormData) {
  await requireStaff();
  const d = parse(z.object({ id: text(40), action: z.enum(["approve", "reject"]) }), form, "/admin/feedback");
  await db.articleComment.update({ where: { id: d.id }, data: { status: d.action === "approve" ? "APPROVED" : "REJECTED" } });
  revalidatePath("/", "layout");
  back("/admin/feedback", "ok", `Comment ${d.action}d`);
}

/* ---------- articles ---------- */

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "article";

export async function saveArticle(form: FormData) {
  await requireStaff();
  const d = parse(z.object({
    id: optional(text(40)), title: text(160), excerpt: text(400), body: z.string().trim().min(1).max(50_000),
    author: text(80), published: optional(z.literal("on")),
    coverImage: optional(z.string().refine(isPhoto, "Unknown photo")),
  }), form, "/admin/articles");
  const published = d.published === "on";
  const existing = d.id ? await db.article.findUnique({ where: { id: d.id } }) : null;
  const fields = { title: d.title, excerpt: d.excerpt, body: d.body, author: d.author, coverImage: d.coverImage ?? null, published,
    publishedAt: published ? (existing?.publishedAt ?? new Date()) : existing?.publishedAt ?? null };
  if (existing) {
    await db.article.update({ where: { id: existing.id }, data: fields });
  } else {
    let slug = slugify(d.title);
    if (await db.article.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36)}`;
    await db.article.create({ data: { ...fields, slug } });
  }
  revalidatePath("/", "layout");
  back("/admin/articles", "ok", `${published ? "Published" : "Saved draft"}: ${d.title}`);
}

export async function deleteArticle(form: FormData) {
  await requireStaff();
  const d = parse(z.object({ id: text(40) }), form, "/admin/articles");
  await db.article.delete({ where: { id: d.id } });
  revalidatePath("/", "layout");
  back("/admin/articles", "ok", "Article deleted");
}
