import { Suspense } from "react";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/session";
import { kg, market } from "@/lib/format";
import { recordSale } from "../actions";
import { Field, Flash, today, type Search } from "../ui";

async function Sales() {
  await requireStaff();
  const [lots, buyers, sales] = await Promise.all([
    db.harvestLot.findMany({ where: { availableKg: { gt: 0 } }, include: { farm: true }, orderBy: { code: "asc" } }),
    db.buyer.findMany({ orderBy: { name: "asc" } }),
    db.sale.findMany({ include: { lot: true, buyer: true }, orderBy: { soldOn: "desc" }, take: 50 }),
  ]);
  return (
    <>
      <h2>Record a sale</h2>
      <form action={recordSale} className="formgrid">
        <Field label="Lot"><select name="lotId" id="sLot">{lots.map((l) => <option key={l.id} value={l.id}>{l.code} · {kg(l.availableKg)} left</option>)}</select></Field>
        <Field label="Existing buyer"><select name="buyerId" id="sBuyer"><option value="">New buyer (fill in below)</option>{buyers.map((b) => <option key={b.id} value={b.id}>{b.name}, {b.country}</option>)}</select></Field>
        <Field label="New buyer name"><input name="buyerName" id="sBuyerName" /></Field>
        <Field label="New buyer country"><input name="buyerCountry" id="sBuyerCountry" /></Field>
        <Field label="Kilograms"><input type="number" name="kg" id="sKg" min={1} required /></Field>
        <Field label="Sold on"><input type="date" name="soldOn" id="sDate" defaultValue={today()} required /></Field>
        <Field label="Market"><select name="market" id="sMarket"><option value="LOCAL">Local</option><option value="EXPORT">Export</option></select></Field>
        <div><button>Record sale</button></div>
      </form>
      <h2 style={{ marginTop: 32 }}>Recent sales</h2>
      <table className="stack">
        <thead><tr><th>Date</th><th>Lot</th><th>Buyer</th><th>Volume</th><th>Market</th></tr></thead>
        <tbody>{sales.map((s) => (
          <tr key={s.id}><td>{s.soldOn.toLocaleDateString("en-KE", { timeZone: "Africa/Nairobi" })}</td><td>{s.lot.code}</td><td>{s.buyer.name}</td><td>{kg(s.kg)}</td><td>{market(s.market)}</td></tr>))}
        </tbody>
      </table>
    </>
  );
}

export default function Page({ searchParams }: { searchParams: Search }) {
  return (<><h1>Sales</h1><Suspense><Flash searchParams={searchParams} /></Suspense><Sales /></>);
}
