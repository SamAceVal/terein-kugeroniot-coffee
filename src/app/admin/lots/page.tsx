import { Suspense } from "react";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/session";
import { kg } from "@/lib/format";
import { createLot } from "../actions";
import { Field, Flash, today, type Search } from "../ui";

async function Lots() {
  await requireStaff();
  const [farms, lots] = await Promise.all([
    db.farm.findMany({ include: { plantings: { include: { batch: { include: { variety: true } } } } }, orderBy: { name: "asc" } }),
    db.harvestLot.findMany({ include: { farm: true, batches: { include: { batch: true } } }, orderBy: { harvestedOn: "desc" } }),
  ]);
  return (
    <>
      <h2>Record a harvest lot</h2>
      <form action={createLot} className="formgrid">
        <Field label="Farm"><select name="farmId" id="lFarm">{farms.map((f) => <option key={f.id} value={f.id}>{f.name} ({f.code})</option>)}</select></Field>
        <fieldset style={{ gridColumn: "1 / -1", border: "1px solid var(--line)", borderRadius: 10 }}>
          <legend>Seedling batches in this lot (only batches planted on the chosen farm are accepted)</legend>
          {farms.map((f) => (
            <div key={f.id} style={{ marginBottom: 8 }}><b style={{ fontSize: 14 }}>{f.name}</b>
              {f.plantings.length ? f.plantings.map((p) => (
                <label key={p.id} style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 400, margin: 0 }}>
                  <input type="checkbox" name="batchIds" value={p.batchId} style={{ width: 22, minHeight: 22 }} /> {p.batch.code} · {p.batch.variety.name}
                </label>)) : <span className="sample"> no plantings yet</span>}
            </div>))}
        </fieldset>
        <Field label="Harvest name"><input name="harvest" id="lHarvest" placeholder="Oct 2026 main crop" required /></Field>
        <Field label="Harvested on"><input type="date" name="harvestedOn" id="lDate" defaultValue={today()} required /></Field>
        <Field label="Process"><select name="process" id="lProcess"><option>Washed</option><option>Natural</option><option>Honey</option></select></Field>
        <Field label="Wet mill or drying site"><input name="station" id="lStation" required /></Field>
        <Field label="Grade"><select name="grade" id="lGrade">{["AA", "AB", "PB", "C", "E", "TT", "T", "MH", "ML"].map((g) => <option key={g}>{g}</option>)}</select></Field>
        <Field label="Cup score (optional)"><input type="number" name="cupScore" id="lScore" min={0} max={100} step="0.25" /></Field>
        <Field label="Green coffee (kg)"><input type="number" name="greenKg" id="lKg" min={1} required /></Field>
        <Field label="Market"><select name="market" id="lMarket"><option value="LOCAL">Local</option><option value="EXPORT">Export</option></select></Field>
        <div><button>Create lot</button></div>
      </form>
      <h2 style={{ marginTop: 32 }}>Lots</h2>
      <table className="stack">
        <thead><tr><th>Lot</th><th>Farm</th><th>Batches</th><th>Grade</th><th>Available</th></tr></thead>
        <tbody>{lots.map((l) => (
          <tr key={l.id}><td>{l.code}</td><td>{l.farm.name}</td><td>{l.batches.map((b) => b.batch.code).join(", ")}</td><td>{l.grade} {l.process}</td><td>{kg(l.availableKg)} of {kg(l.greenKg)}</td></tr>))}
        </tbody>
      </table>
    </>
  );
}

export default function Page({ searchParams }: { searchParams: Search }) {
  return (<><h1>Harvest lots</h1><Suspense><Flash searchParams={searchParams} /></Suspense><Lots /></>);
}
