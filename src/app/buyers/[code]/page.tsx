import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { kg, market } from "@/lib/format";
import { SampleForm } from "./form";

async function Lot({ params }: { params: Promise<{ code: string }> }) {
  await connection();
  const code = decodeURIComponent((await params).code).toUpperCase();
  const lot = await db.harvestLot.findUnique({ where: { code }, include: { farm: true } });
  if (!lot) notFound();
  return (
    <div className="wrap narrow">
      <h1>Request {lot.code}</h1>
      <p>{lot.grade} {lot.process.toLowerCase()} from {lot.farm.name}, {lot.farm.county}. {kg(lot.availableKg)} available for {market(lot.market).toLowerCase()} buyers. <Link href={`/trace/${lot.code}`}>See its full trace.</Link></p>
      <SampleForm lot={lot.code} />
    </div>
  );
}

export default function Page({ params }: { params: Promise<{ code: string }> }) {
  return <div className="band"><Suspense fallback={<p>Loading lot…</p>}><Lot params={params} /></Suspense></div>;
}
