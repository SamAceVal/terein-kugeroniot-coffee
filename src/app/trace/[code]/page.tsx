import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { resolveTrace } from "@/lib/trace";
import { kg, market, monthYear } from "@/lib/format";
import { TraceSearch } from "../search";

async function Chain({ params }: { params: Promise<{ code: string }> }) {
  await connection();
  const code = decodeURIComponent((await params).code);
  const t = await resolveTrace(code);
  if (!t) return <><h2>No record for “{code}”</h2><p>Check the code on the tag, or try one of the examples above.</p></>;

  const sales = t.lots.flatMap((l) => l.sales.map((s) => ({ ...s, lot: l.code })));
  const steps = [
    { title: "Seedling batch", body: t.batches.map((b) => (
      <div className="kv" key={b.id}>
        <div><span>Batch</span><Link href={`/trace/${b.code}`}>{b.code}</Link></div><div><span>Variety</span>{b.variety.name}</div>
        <div><span>Sown</span>{monthYear(b.sownOn)}</div><div><span>Nursery</span>{b.nursery}</div><div><span>Source</span>{b.motherSource}</div>
      </div>)) },
    { title: "Farm", body: t.farms.length ? t.farms.map((f) => (
      <div className="kv" key={f.id}>
        <div><span>Farm</span><Link href={`/trace/${f.code}`}>{f.name}</Link></div><div><span>Code</span>{f.code}</div>
        <div><span>County</span>{f.county}</div><div><span>Altitude</span>{f.altitudeM.toLocaleString("en-KE")} m</div><div><span>Farmer</span>{f.farmerName}</div>
      </div>)) : <p>Not yet planted on a registered farm.</p> },
    { title: "Harvest lot", body: t.lots.length ? t.lots.map((l) => (
      <div className="kv" key={l.id}>
        <div><span>Lot</span><Link href={`/trace/${l.code}`}>{l.code}</Link></div><div><span>Harvest</span>{l.harvest}</div>
        <div><span>Process</span>{l.process}, {l.station}</div><div><span>Grade</span>{l.grade}</div>
        <div><span>Cup score</span>{l.cupScore?.toFixed(1) ?? "Not cupped"}</div><div><span>Volume</span>{kg(l.greenKg)} green</div>
      </div>)) : <p>No harvest recorded yet.</p> },
    { title: "Buyer", body: sales.length ? sales.map((s) => (
      <div className="kv" key={s.id}>
        <div><span>Buyer</span>{s.buyer.name}</div><div><span>Market</span>{market(s.market)}</div>
        <div><span>Volume</span>{kg(s.kg)}</div><div><span>Date</span>{monthYear(s.soldOn)}</div><div><span>From lot</span>{s.lot}</div>
      </div>)) : <p>Not sold yet. <Link href="/buyers">See available lots.</Link></p> },
  ];

  return (
    <div className="split">
      <div>
        <h2>{t.code}</h2>
        <ol className="steps">
          {steps.map((s, i) => (
            <li key={s.title} className={i === t.stage ? "hit" : undefined}>
              <span className="dot">{i + 1}</span><div><h3>{s.title}</h3>{s.body}</div>
            </li>
          ))}
        </ol>
      </div>
      <div className="qrbox">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/api/qr/${t.code}`} alt={`QR code for ${t.code}`} width={200} height={200} />
        <p style={{ margin: "6px 0 0", fontSize: 13 }}>{t.code}<br /><a href={`/api/qr/${t.code}`} download={`${t.code}.svg`}>Download tag</a></p>
      </div>
    </div>
  );
}

export default function Page({ params }: { params: Promise<{ code: string }> }) {
  return (
    <>
      <TraceSearch />
      <div className="band"><div className="wrap">
        <Suspense fallback={<p>Tracing…</p>}><Chain params={params} /></Suspense>
      </div></div>
    </>
  );
}
