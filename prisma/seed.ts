// Sample data for development. Farms, farmers, lots and buyers are fictional.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const d = (s: string) => new Date(s + "T00:00:00+03:00");

async function main() {
  // This script WIPES the database and loads fictional sample data. Never run it on the live site.
  const allowed = process.env.ALLOW_SAMPLE_SEED === "yes" || process.env.DEMO_MODE === "yes";
  if (process.env.NODE_ENV === "production" && !allowed) {
    throw new Error("Refusing to load sample data in production. Use `npm run db:setup` instead.");
  }
  await db.$transaction([
    db.articleComment.deleteMany(), db.article.deleteMany(), db.review.deleteMany(),
    db.payment.deleteMany(), db.orderItem.deleteMany(), db.order.deleteMany(),
    db.sampleRequest.deleteMany(), db.sale.deleteMany(), db.buyer.deleteMany(),
    db.lotBatch.deleteMany(), db.harvestLot.deleteMany(), db.farmPlanting.deleteMany(),
    db.farm.deleteMany(), db.seedlingBatch.deleteMany(), db.variety.deleteMany(),
  ]);

  const varieties = [
    { slug: "batian", name: "Batian", altitude: "1,400–2,000 m", traits: ["CBD resistant", "Rust resistant"],
      description: "Tall, high-yield and resistant to coffee berry disease and leaf rust. Good cup quality.",
      batch: { code: "BAT-2406-BT", sown: "2024-06-10", qty: 12000, stock: 8200, price: 45, age: 8 } },
    { slug: "ruiru-11", name: "Ruiru 11", altitude: "1,300–1,900 m", traits: ["CBD resistant", "Rust resistant", "Compact"],
      description: "Compact tree for dense planting, about 2,500 trees per hectare. Lower spraying costs.",
      batch: { code: "BAT-2405-RU", sown: "2024-05-14", qty: 18000, stock: 12500, price: 40, age: 7 } },
    { slug: "sl28", name: "SL28", altitude: "1,400–2,100 m", traits: ["Specialty cup", "Drought tolerant"],
      description: "Classic Kenyan specialty variety with bright acidity. Needs disease management.",
      batch: { code: "BAT-2407-SL28", sown: "2024-07-02", qty: 9000, stock: 6400, price: 35, age: 9 } },
    { slug: "sl34", name: "SL34", altitude: "1,500–2,100 m", traits: ["High rainfall", "Specialty cup"],
      description: "Suited to wetter, higher zones. Heavy body and strong cup.",
      batch: { code: "BAT-2407-SL34", sown: "2024-07-05", qty: 6000, stock: 3900, price: 35, age: 9 } },
    { slug: "k7", name: "K7", altitude: "Below 1,500 m", traits: ["Rust resistant", "Low altitude"],
      description: "For lower-altitude farms where leaf rust is common.",
      batch: { code: "BAT-2404-K7", sown: "2024-04-20", qty: 4000, stock: 2100, price: 30, age: 10 } },
  ];
  const batch: Record<string, string> = {};
  for (const v of varieties) {
    const created = await db.variety.create({
      data: {
        slug: v.slug, name: v.name, altitude: v.altitude, traits: v.traits, description: v.description,
        batches: { create: {
          code: v.batch.code, nursery: "Terein Kugeroniot nursery", sownOn: d(v.batch.sown),
          motherSource: "Certified mother trees", quantity: v.batch.qty, stock: v.batch.stock,
          priceKes: v.batch.price, ageMonths: v.batch.age,
        } },
      },
      include: { batches: true },
    });
    batch[v.batch.code] = created.batches[0].id;
  }

  const farms = [
    { code: "FRM-NY-031", name: "Gakuyu Hill Farm", farmerName: "Wanjiru M.", county: "Nyeri", altitudeM: 1780, hectares: 2.4, trees: 5200,
      plant: [["BAT-2407-SL28", 3000], ["BAT-2405-RU", 2200]] },
    { code: "FRM-KR-012", name: "Kiamutugu Ridge", farmerName: "Peter K.", county: "Kirinyaga", altitudeM: 1650, hectares: 1.6, trees: 3900,
      plant: [["BAT-2406-BT", 3900]] },
    { code: "FRM-MU-044", name: "Kangema Smallholding", farmerName: "Grace N.", county: "Murang'a", altitudeM: 1720, hectares: 0.8, trees: 1900,
      plant: [["BAT-2407-SL34", 1100], ["BAT-2406-BT", 800]] },
    { code: "FRM-EM-007", name: "Runyenjes Terraces", farmerName: "Daniel M.", county: "Embu", altitudeM: 1520, hectares: 3.1, trees: 6800,
      plant: [["BAT-2405-RU", 4800], ["BAT-2404-K7", 2000]] },
  ] as const;
  const farm: Record<string, string> = {};
  for (const f of farms) {
    const { plant, ...data } = f;
    const created = await db.farm.create({
      data: { ...data, plantings: { create: plant.map(([b, q]) => ({ batchId: batch[b], quantity: q, plantedOn: d("2025-03-15") })) } },
    });
    farm[f.code] = created.id;
  }

  const buyers = {
    berlin: await db.buyer.create({ data: { name: "Example roaster, Berlin", country: "Germany", market: "EXPORT" } }),
    seoul: await db.buyer.create({ data: { name: "Example importer, Seoul", country: "South Korea", market: "EXPORT" } }),
    nairobi: await db.buyer.create({ data: { name: "Example café group, Nairobi", country: "Kenya", market: "LOCAL" } }),
    mombasa: await db.buyer.create({ data: { name: "Example roastery, Mombasa", country: "Kenya", market: "LOCAL" } }),
  };

  const lots = [
    { code: "LOT-NY-25-014", farm: "FRM-NY-031", batches: ["BAT-2407-SL28"], harvest: "Oct 2025 main crop", on: "2025-10-20", process: "Washed", station: "Gakuyu wet mill", grade: "AA", cupScore: 87, greenKg: 1800, availableKg: 600, market: "EXPORT",
      sales: [[buyers.berlin.id, 900, "2026-02-10", "EXPORT"], [buyers.nairobi.id, 300, "2026-03-04", "LOCAL"]] },
    { code: "LOT-NY-25-015", farm: "FRM-NY-031", batches: ["BAT-2405-RU"], harvest: "Oct 2025 main crop", on: "2025-10-28", process: "Washed", station: "Gakuyu wet mill", grade: "AB", cupScore: 84.5, greenKg: 2400, availableKg: 2400, market: "LOCAL", sales: [] },
    { code: "LOT-KR-25-006", farm: "FRM-KR-012", batches: ["BAT-2406-BT"], harvest: "Nov 2025 main crop", on: "2025-11-12", process: "Natural", station: "Kiamutugu drying beds", grade: "AB", cupScore: 85.5, greenKg: 1300, availableKg: 450, market: "EXPORT",
      sales: [[buyers.seoul.id, 850, "2026-01-22", "EXPORT"]] },
    { code: "LOT-MU-25-021", farm: "FRM-MU-044", batches: ["BAT-2407-SL34"], harvest: "Dec 2025 main crop", on: "2025-12-05", process: "Washed", station: "Kangema wet mill", grade: "PB", cupScore: 86, greenKg: 420, availableKg: 420, market: "EXPORT", sales: [] },
    { code: "LOT-EM-25-003", farm: "FRM-EM-007", batches: ["BAT-2404-K7", "BAT-2405-RU"], harvest: "Jun 2025 fly crop", on: "2025-06-18", process: "Washed", station: "Runyenjes wet mill", grade: "C", cupScore: 82, greenKg: 3100, availableKg: 1200, market: "LOCAL",
      sales: [[buyers.mombasa.id, 1900, "2025-09-15", "LOCAL"]] },
  ] as const;
  for (const l of lots) {
    await db.harvestLot.create({
      data: {
        code: l.code, farmId: farm[l.farm], harvest: l.harvest, harvestedOn: d(l.on), process: l.process, station: l.station,
        grade: l.grade, cupScore: l.cupScore, greenKg: l.greenKg, availableKg: l.availableKg, market: l.market,
        batches: { create: l.batches.map((b) => ({ batchId: batch[b] })) },
        sales: { create: l.sales.map(([buyerId, kg, on, market]) => ({ buyerId, kg, soldOn: d(on), market })) },
      },
    });
  }
  // A starter guide. Reviews are not seeded: feedback must come from real farmers and customers.
  await db.article.create({
    data: {
      slug: "planting-your-coffee-seedlings", title: "Planting your coffee seedlings", author: "Terein Kugeroniot team", coverImage: "seedling-leaves",
      published: true, publishedAt: d("2026-12-01"),
      excerpt: "Prepare holes early, plant at the start of the long rains, and keep your batch tag so your harvest can be traced.",
      body: [
        "Dig planting holes about 60 cm wide and 60 cm deep two to three months before planting. Keep the topsoil to one side, then refill the hole with that topsoil mixed with well-rotted manure so it can settle.",
        "Spacing depends on the variety. Compact Ruiru 11 can be planted about 2 m by 2 m, which gives roughly 2,500 trees per hectare. Taller varieties such as SL28, SL34 and Batian need wider spacing, around 2.7 m by 2.7 m. Ask our team if you are not sure what suits your farm.",
        "Plant at the start of the long rains so the roots establish before the dry season. Remove the polythene sleeve carefully, set the seedling at the same depth it grew in the nursery, firm the soil and mulch around the base without touching the stem.",
        "Keep the batch tag that came with your seedlings and register your farm with us. When your first harvest is delivered, the lot is linked back to that batch, so buyers can see exactly where your coffee came from.",
      ].join("\n\n"),
    },
  });
  console.log("Seeded sample data.");
}

main().finally(() => db.$disconnect());
