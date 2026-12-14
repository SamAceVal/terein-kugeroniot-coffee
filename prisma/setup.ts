// Production-safe setup: adds the seedling varieties if missing. Never deletes anything.
// Run with `npm run db:setup` after `prisma migrate deploy`.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const VARIETIES = [
  { slug: "batian", name: "Batian", altitude: "1,400–2,000 m", traits: ["CBD resistant", "Rust resistant"],
    description: "Tall, high-yield and resistant to coffee berry disease and leaf rust. Good cup quality." },
  { slug: "ruiru-11", name: "Ruiru 11", altitude: "1,300–1,900 m", traits: ["CBD resistant", "Rust resistant", "Compact"],
    description: "Compact tree for dense planting, about 2,500 trees per hectare. Lower spraying costs." },
  { slug: "sl28", name: "SL28", altitude: "1,400–2,100 m", traits: ["Specialty cup", "Drought tolerant"],
    description: "Classic Kenyan specialty variety with bright acidity. Needs disease management." },
  { slug: "sl34", name: "SL34", altitude: "1,500–2,100 m", traits: ["High rainfall", "Specialty cup"],
    description: "Suited to wetter, higher zones. Heavy body and strong cup." },
  { slug: "k7", name: "K7", altitude: "Below 1,500 m", traits: ["Rust resistant", "Low altitude"],
    description: "For lower-altitude farms where leaf rust is common." },
];

async function main() {
  for (const v of VARIETIES) {
    await db.variety.upsert({ where: { slug: v.slug }, create: v, update: {} });
  }
  console.log(`Varieties ready: ${VARIETIES.map((v) => v.name).join(", ")}`);
}

main().finally(() => db.$disconnect());
