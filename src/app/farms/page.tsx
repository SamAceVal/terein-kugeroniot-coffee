import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { Photo } from "@/components/photo";

export const metadata: Metadata = { title: "Farms" };

async function Farms() {
  await connection();
  const farms = await db.farm.findMany({
    include: { plantings: { include: { batch: true } }, lots: { select: { code: true } } },
    orderBy: { name: "asc" },
  });
  const trees = farms.reduce((a, f) => a + f.trees, 0);
  const ha = farms.reduce((a, f) => a + f.hectares, 0);
  const lots = farms.reduce((a, f) => a + f.lots.length, 0);
  return (
    <>
      <div className="band alt"><div className="wrap split-photo">
        <div>
        <h1>Farms growing our seedlings</h1>
        <p>Each registered farm records which seedling batches it planted and which harvest lots it produced.</p>
        <div className="stats">
          <div><b>{farms.length}</b>registered farms</div>
          <div><b>{trees.toLocaleString("en-KE")}</b>traced trees</div>
          <div><b>{ha.toFixed(1)} ha</b>under coffee</div>
          <div><b>{lots}</b>harvest lots</div>
        </div>
        </div>
        <Photo name="farmer-field" preload sizes="(max-width: 760px) 100vw, 40vw" className="side-photo" />
      </div></div>
      <div className="band"><div className="wrap grid">
        {farms.map((f) => (
          <div className="card" key={f.id}>
            <h3>{f.name}</h3>
            <div className="tags"><span className="tag">{f.county}</span><span className="tag">{f.altitudeM.toLocaleString("en-KE")} m</span><span className="tag">{f.code}</span></div>
            <div className="kv">
              <div><span>Farmer</span>{f.farmerName}</div>
              <div><span>Area</span>{f.hectares} ha</div>
              <div><span>Trees</span>{f.trees.toLocaleString("en-KE")}</div>
              <div><span>Seedling batches</span>{f.plantings.map((p) => p.batch.code).join(", ")}</div>
            </div>
            <div><span className="sample">Harvest lots</span><br />
              {f.lots.length ? f.lots.map((l, i) => <span key={l.code}>{i ? " · " : ""}<Link href={`/trace/${l.code}`}>{l.code}</Link></span>) : "None yet"}
            </div>
            <div className="row"><Link className="btn ghost" href={`/trace/${f.code}`}>Trace this farm</Link></div>
          </div>
        ))}
      </div></div>
    </>
  );
}

export default function Page() {
  return <Suspense fallback={<div className="band"><p>Loading farms…</p></div>}><Farms /></Suspense>;
}
