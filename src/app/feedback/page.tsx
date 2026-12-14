import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { ReviewCard, Stars } from "@/components/reviews";
import { Photo } from "@/components/photo";
import { ReviewForm } from "./form";

export const metadata: Metadata = { title: "Feedback" };

type SP = Promise<{ role?: string; code?: string }>;
const ROLES = [["All", undefined], ["Farmers", "FARMER"], ["Seedling customers", "CUSTOMER"], ["Coffee buyers", "BUYER"]] as const;

async function Reviews({ searchParams }: { searchParams: SP }) {
  await connection();
  const sp = await searchParams;
  const role = ROLES.find(([, v]) => v === sp.role)?.[1];
  const [reviews, agg] = await Promise.all([
    db.review.findMany({ where: { status: "APPROVED", ...(role && { role }) }, orderBy: { createdAt: "desc" }, take: 60 }),
    db.review.aggregate({ where: { status: "APPROVED" }, _avg: { rating: true }, _count: true }),
  ]);
  return (
    <>
      {agg._count > 0 && <p><Stars n={Math.round(agg._avg.rating ?? 0)} /> {agg._avg.rating?.toFixed(1)} average from {agg._count} review{agg._count > 1 ? "s" : ""}</p>}
      <div className="filters">
        {ROLES.map(([label, v]) => <Link key={label} href={v ? `/feedback?role=${v}` : "/feedback"} aria-current={role === v ? "true" : undefined}>{label}</Link>)}
      </div>
      {reviews.length ? <div className="grid">{reviews.map((r) => <ReviewCard key={r.id} r={r} />)}</div>
        : <p>No published feedback here yet. Be the first to share yours below.</p>}
    </>
  );
}

async function Form({ searchParams }: { searchParams: SP }) {
  const code = (await searchParams).code?.slice(0, 30) ?? "";
  return <ReviewForm code={code} />;
}

export default function Page({ searchParams }: { searchParams: SP }) {
  return (
    <>
      <div className="band alt"><div className="wrap split-photo">
        <div>
          <h1>What farmers and customers say</h1>
          <p>Honest feedback on our seedlings, farmer support, delivery and coffee. Every review is from a real farmer, customer or buyer and is checked by our team before it appears.</p>
        </div>
        <Photo name="coffee-drinker" preload sizes="(max-width: 760px) 100vw, 40vw" className="side-photo" />
      </div></div>
      <div className="band"><div className="wrap">
        <Suspense fallback={<p>Loading feedback…</p>}><Reviews searchParams={searchParams} /></Suspense>
      </div></div>
      <div className="band alt" id="share"><div className="wrap">
        <h2>Share your feedback</h2>
        <Suspense><Form searchParams={searchParams} /></Suspense>
      </div></div>
    </>
  );
}
