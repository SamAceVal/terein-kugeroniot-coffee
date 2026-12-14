import { db } from "@/lib/db";
import { requireStaff } from "@/lib/session";
import { COUNTIES } from "@/lib/codes";
import { createFarm, recordPlanting } from "../actions";
import { Field, Flash, today, type Search } from "../ui";
import { Suspense } from "react";

async function Farms() {
  await requireStaff();
  const [farms, batches] = await Promise.all([
    db.farm.findMany({ include: { plantings: { include: { batch: true } } }, orderBy: { name: "asc" } }),
    db.seedlingBatch.findMany({ include: { variety: true }, orderBy: { code: "asc" } }),
  ]);
  return (
    <>
      <h2>Record a planting</h2>
      <p className="sample">Delivered orders that are linked to a farm are recorded automatically.</p>
      <form action={recordPlanting} className="formgrid">
        <Field label="Farm"><select name="farmId" id="pFarm">{farms.map((f) => <option key={f.id} value={f.id}>{f.name} ({f.code})</option>)}</select></Field>
        <Field label="Seedling batch"><select name="batchId" id="pBatch">{batches.map((b) => <option key={b.id} value={b.id}>{b.code} · {b.variety.name}</option>)}</select></Field>
        <Field label="Seedlings planted"><input type="number" name="quantity" id="pQty" min={1} required /></Field>
        <Field label="Planted on"><input type="date" name="plantedOn" id="pDate" defaultValue={today()} required /></Field>
        <div><button>Record planting</button></div>
      </form>

      <h2 style={{ marginTop: 32 }}>Register a farm</h2>
      <form action={createFarm} className="formgrid">
        <Field label="Farm name"><input name="name" id="fName" required /></Field>
        <Field label="Farmer"><input name="farmerName" id="fFarmer" required /></Field>
        <Field label="Phone (optional)"><input name="phone" id="fPhone" inputMode="tel" /></Field>
        <Field label="County"><select name="county" id="fCounty">{COUNTIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Altitude (m)"><input type="number" name="altitudeM" id="fAlt" min={0} required /></Field>
        <Field label="Area (ha)"><input type="number" name="hectares" id="fHa" min={0} step="0.1" required /></Field>
        <Field label="Coffee trees"><input type="number" name="trees" id="fTrees" min={0} required /></Field>
        <Field label="Latitude (optional)"><input type="number" name="latitude" id="fLat" step="any" /></Field>
        <Field label="Longitude (optional)"><input type="number" name="longitude" id="fLng" step="any" /></Field>
        <div><button>Register farm</button></div>
      </form>

      <h2 style={{ marginTop: 32 }}>Farms</h2>
      <table className="stack">
        <thead><tr><th>Code</th><th>Farm</th><th>County</th><th>Plantings</th></tr></thead>
        <tbody>{farms.map((f) => (
          <tr key={f.id}><td>{f.code}</td><td>{f.name}<br /><small className="sample">{f.farmerName}{f.phone ? ` · ${f.phone}` : ""}</small></td><td>{f.county}</td>
            <td>{f.plantings.map((p) => `${p.batch.code} (${p.quantity.toLocaleString("en-KE")})`).join(", ") || "None"}</td></tr>))}
        </tbody>
      </table>
    </>
  );
}

export default function Page({ searchParams }: { searchParams: Search }) {
  return (<><h1>Farms and plantings</h1><Suspense><Flash searchParams={searchParams} /></Suspense><Farms /></>);
}
