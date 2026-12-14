import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { kg, market } from "@/lib/format";
import { Photo } from "@/components/photo";

const PACKING = [
  ["sack-green-beans", "Export green coffee", "Green coffee in jute sacks, each marked with its lot code for traceability."],
  ["retail-bag", "Local roasters and shops", "Smaller packs for local roasters, cafés and retailers."],
  ["sack-roasted-beans", "Roasted to order", "Roasted coffee in bulk sacks for cafés and resellers, on request."],
] as const;

export const metadata: Metadata = { title: "Buy green coffee" };

async function Lots({ searchParams }: { searchParams: Promise<{ market?: string }> }) {
  await connection();
  const m = (await searchParams).market?.toUpperCase();
  const filter = m === "LOCAL" || m === "EXPORT" ? m : undefined;
  const all = await db.harvestLot.findMany({ where: { availableKg: { gt: 0 } }, include: { farm: true }, orderBy: { cupScore: "desc" } });
  const lots = filter ? all.filter((l) => l.market === filter) : all;
  const avail = all.reduce((a, l) => a + l.availableKg, 0);
  const exp = all.filter((l) => l.market === "EXPORT").reduce((a, l) => a + l.availableKg, 0);
  const top = Math.max(0, ...all.map((l) => l.cupScore ?? 0));
  return (
    <>
      <div className="band alt"><div className="wrap split-photo">
        <div>
        <h1>Traceable green coffee for local and export buyers</h1>
        <p>Every lot links back to its farm and seedling batches. Request a sample or reserve volume for local roasting or export.</p>
        <div className="stats">
          <div><b>{kg(avail)}</b>green coffee available</div>
          <div><b>{kg(exp)}</b>export grade</div>
          <div><b>{top.toFixed(1)}</b>top cup score</div>
          <div><b>{all.length}</b>lots traced to seedling batch</div>
        </div>
        </div>
        <Photo name="warehouse-sacks" preload sizes="(max-width: 760px) 100vw, 40vw" className="side-photo" />
      </div></div>
      <div className="band"><div className="wrap">
        <div className="filters">
          {[["All markets", undefined], ["Local", "LOCAL"], ["Export", "EXPORT"]].map(([label, v]) => (
            <Link key={label} href={v ? `/buyers?market=${v.toLowerCase()}` : "/buyers"} aria-current={filter === v ? "true" : undefined}>{label}</Link>
          ))}
        </div>
        <table className="stack">
          <thead><tr><th>Lot</th><th>Farm</th><th>Grade and process</th><th>Cup score</th><th>Available</th><th>Market</th><th></th></tr></thead>
          <tbody>
            {lots.map((l) => (
              <tr key={l.id}>
                <td data-l="Lot"><Link href={`/trace/${l.code}`}>{l.code}</Link></td>
                <td data-l="Farm">{l.farm.name}<br /><small className="sample">{l.farm.county}, {l.farm.altitudeM} m</small></td>
                <td data-l="Grade">{l.grade}, {l.process}</td>
                <td data-l="Cup score"><b>{l.cupScore?.toFixed(1) ?? "–"}</b>{l.cupScore != null && <div className="bar"><i style={{ width: `${Math.max(0, Math.min(100, (l.cupScore - 80) * 10))}%` }} /></div>}</td>
                <td data-l="Available">{kg(l.availableKg)}</td>
                <td data-l="Market"><span className={`tag ${l.market === "EXPORT" ? "r" : ""}`}>{market(l.market)}</span></td>
                <td><Link className="btn ghost" href={`/buyers/${l.code}`}>Request sample</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div></div>
      <div className="band alt"><div className="wrap">
        <h2>Packed for your market</h2>
        <p>Tell us how you need it when you request a lot.</p>
        <div className="grid">
          {PACKING.map(([name, title, text]) => (
            <figure className="card photo-card" key={name}><Photo name={name} sizes="(max-width: 760px) 100vw, 33vw" /><figcaption><h3>{title}</h3><p>{text}</p></figcaption></figure>
          ))}
        </div>
      </div></div>
    </>
  );
}

export default function Page({ searchParams }: { searchParams: Promise<{ market?: string }> }) {
  return <Suspense fallback={<div className="band"><p>Loading lots…</p></div>}><Lots searchParams={searchParams} /></Suspense>;
}
