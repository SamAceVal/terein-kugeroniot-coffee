import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { Checkout } from "./checkout";

export const metadata: Metadata = { title: "Cart" };

async function Farms() {
  await connection();
  const farms = await db.farm.findMany({ select: { code: true, name: true }, orderBy: { name: "asc" } });
  return <Checkout farms={farms} />;
}

export default function Page() {
  return (
    <div className="band"><div className="wrap narrow">
      <h1>Your order</h1>
      <Suspense fallback={<p>Loading…</p>}><Farms /></Suspense>
    </div></div>
  );
}
