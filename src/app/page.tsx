import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { db } from "@/lib/db";
import { kes } from "@/lib/format";
import { AddToCart } from "@/components/cart";
import { HeroArt } from "@/components/hero-art";
import { ReviewCard } from "@/components/reviews";

const FILTERS = ["All", "CBD resistant", "Rust resistant", "Specialty cup", "Low altitude"];

async function Catalogue({ searchParams }: { searchParams: Promise<{ trait?: string }> }) {
  await connection();
  const trait = (await searchParams).trait;
  const active = trait && FILTERS.includes(trait) ? trait : "All";
  const batches = await db.seedlingBatch.findMany({
    where: { stock: { gt: 0 }, ...(active !== "All" && { variety: { traits: { has: active } } }) },
    include: { variety: true },
    orderBy: { variety: { name: "asc" } },
  });
  return (
    <>
      <div className="filters">
        {FILTERS.map((f) => (
          <Link key={f} href={f === "All" ? "/#seedlings" : `/?trait=${encodeURIComponent(f)}#seedlings`} aria-current={f === active ? "true" : undefined}>{f}</Link>
        ))}
      </div>
      <div className="grid">
        {batches.map((b) => (
          <div className="card" key={b.id}>
            <h3>{b.variety.name}</h3>
            <div className="tags">{b.variety.traits.map((t) => <span className="tag" key={t}>{t}</span>)}</div>
            <p style={{ margin: 0 }}>{b.variety.description}</p>
            <div className="kv">
              <div><span>Altitude</span>{b.variety.altitude}</div>
              <div><span>Age</span>{b.ageMonths} months</div>
              <div><span>In stock</span>{b.stock.toLocaleString("en-KE")}</div>
              <div><span>Batch tag</span><Link href={`/trace/${b.code}`}>{b.code}</Link></div>
            </div>
            <div className="row">
              <span className="price">{kes(b.priceKes)} <small style={{ fontSize: 14, fontWeight: 400 }}>each</small></span>
              <AddToCart code={b.code} name={b.variety.name} priceKes={b.priceKes} max={b.stock} />
            </div>
          </div>
        ))}
        {!batches.length && <p>{active === "All" ? "New seedling batches will be listed here soon." : "No seedlings match this filter right now."}</p>}
      </div>
    </>
  );
}

async function Testimonials() {
  await connection();
  const reviews = await db.review.findMany({ where: { status: "APPROVED", featured: true }, orderBy: { createdAt: "desc" }, take: 6 });
  return (
    <section className="band alt"><div className="wrap">
      <h2>What farmers and customers say</h2>
      {reviews.length ? <div className="grid">{reviews.map((r) => <ReviewCard key={r.id} r={r} />)}</div>
        : <p>We&apos;re collecting the first reviews from farmers and customers.</p>}
      <p style={{ marginTop: 18 }}><Link href="/feedback">Read all feedback</Link> · <Link href="/feedback#share">Share yours</Link></p>
    </div></section>
  );
}

export default function Home({ searchParams }: { searchParams: Promise<{ trait?: string }> }) {
  return (
    <>
      <section className="band hero">
        <div className="wrap">
          <div>
            <h1>Certified coffee seedlings, traced from nursery to cup</h1>
            <p>Every seedling leaves our nursery with a batch tag. Plant it, register your farm, and the beans it grows carry that history to buyers in Kenya and abroad.</p>
            <div className="chain"><span>Seedling batch</span><span>Your farm</span><span>Harvest lot</span><span>Buyer</span></div>
            <p style={{ marginTop: 22 }}>
              <a className="btn" href="#seedlings">Shop seedlings</a>
              <Link href="/trace" style={{ marginLeft: 14 }}>Trace a code</Link>
            </p>
          </div>
          <HeroArt />
        </div>
      </section>
      <section className="band" id="seedlings">
        <div className="wrap">
          <h2>Seedlings in stock</h2>
          <p>Seedlings hardened for field planting. Choose the variety that suits your altitude and disease pressure.</p>
          <Suspense fallback={<p>Loading seedlings…</p>}>
            <Catalogue searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
      <Suspense><Testimonials /></Suspense>
    </>
  );
}
