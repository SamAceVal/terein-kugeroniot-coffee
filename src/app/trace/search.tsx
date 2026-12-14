import Link from "next/link";

const SAMPLES = ["LOT-NY-25-014", "LOT-KR-25-006", "FRM-MU-044", "BAT-2405-RU"];

export function TraceSearch({ value = "" }: { value?: string }) {
  return (
    <div className="band alt"><div className="wrap">
      <h1>Trace a plant or a bag of beans</h1>
      <p>Scan the QR tag on a seedling or a coffee bag, or type its code. Batch (BAT), farm (FRM) and lot (LOT) codes all work.</p>
      <form className="search" action="/trace">
        <input name="code" defaultValue={value} placeholder="e.g. LOT-NY-25-014" aria-label="Trace code" autoComplete="off" />
        <button>Trace</button>
      </form>
      <div className="chips"><span className="sample">Examples:</span>{SAMPLES.map((c) => <Link key={c} href={`/trace/${c}`}>{c}</Link>)}</div>
    </div></div>
  );
}
