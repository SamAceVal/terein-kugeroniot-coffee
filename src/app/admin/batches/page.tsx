import { Suspense } from "react";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/session";
import { kes } from "@/lib/format";
import { createBatch, updateBatch } from "../actions";
import { Field, Flash, today, type Search } from "../ui";

async function Batches() {
  await requireStaff();
  const [varieties, batches] = await Promise.all([
    db.variety.findMany({ orderBy: { name: "asc" } }),
    db.seedlingBatch.findMany({ include: { variety: true, _count: { select: { plantings: true } } }, orderBy: { sownOn: "desc" } }),
  ]);
  return (
    <>
      <h2>Add a batch</h2>
      <form action={createBatch} className="formgrid">
        <Field label="Variety"><select name="varietyId" id="varietyId">{varieties.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select></Field>
        <Field label="Sown on"><input type="date" name="sownOn" id="sownOn" defaultValue={today()} required /></Field>
        <Field label="Seedlings raised"><input type="number" name="quantity" id="quantity" min={1} required /></Field>
        <Field label="Price per seedling (KES)"><input type="number" name="priceKes" id="priceKes" min={1} required /></Field>
        <Field label="Age (months)"><input type="number" name="ageMonths" id="ageMonths" min={0} defaultValue={0} required /></Field>
        <Field label="Nursery"><input name="nursery" id="nursery" defaultValue="Terein Kugeroniot nursery" required /></Field>
        <Field label="Seed or scion source"><input name="motherSource" id="motherSource" defaultValue="Certified mother trees" required /></Field>
        <div><button>Create batch</button></div>
      </form>
      <h2 style={{ marginTop: 32 }}>All batches</h2>
      <table className="stack">
        <thead><tr><th>Batch</th><th>Variety</th><th>Raised</th><th>Farms</th><th>Stock, price and age</th></tr></thead>
        <tbody>{batches.map((b) => (
          <tr key={b.id}>
            <td>{b.code}</td><td>{b.variety.name}</td><td>{b.quantity.toLocaleString("en-KE")}</td><td>{b._count.plantings}</td>
            <td>
              <form action={updateBatch} className="inline">
                <input type="hidden" name="id" value={b.id} />
                <input type="number" name="stock" min={0} defaultValue={b.stock} aria-label={`Stock of ${b.code}`} />
                <input type="number" name="priceKes" min={1} defaultValue={b.priceKes} aria-label={`Price of ${b.code}`} title={kes(b.priceKes)} />
                <input type="number" name="ageMonths" min={0} defaultValue={b.ageMonths} aria-label={`Age of ${b.code} in months`} />
                <button className="ghost">Save</button>
              </form>
            </td>
          </tr>))}
        </tbody>
      </table>
    </>
  );
}

export default function Page({ searchParams }: { searchParams: Search }) {
  return (<><h1>Seedling batches</h1><Suspense><Flash searchParams={searchParams} /></Suspense><Batches /></>);
}
