import { Suspense } from "react";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/session";
import { kes } from "@/lib/format";
import { linkOrderFarm, setOrderStatus } from "../actions";
import { Flash, type Search } from "../ui";

const NEXT: Record<string, string[]> = {
  PENDING_PAYMENT: ["PAID", "CANCELLED"], FAILED: ["PAID", "CANCELLED"], PAID: ["READY", "DELIVERED", "CANCELLED"], READY: ["DELIVERED", "CANCELLED"],
};
const label = (s: string) => s.charAt(0) + s.slice(1).replace("_", " ").toLowerCase();

async function Orders() {
  await requireStaff();
  const [orders, farms] = await Promise.all([
    db.order.findMany({ include: { items: { include: { batch: true } }, payments: { orderBy: { createdAt: "desc" }, take: 1 }, farm: true }, orderBy: { createdAt: "desc" }, take: 100 }),
    db.farm.findMany({ select: { id: true, name: true, code: true }, orderBy: { name: "asc" } }),
  ]);
  return (
    <table className="stack">
      <thead><tr><th>Order</th><th>Customer</th><th>Seedlings</th><th>Payment</th><th>Farm</th><th>Status</th></tr></thead>
      <tbody>{orders.map((o) => (
        <tr key={o.id}>
          <td>{o.ref}<br /><small className="sample">{o.createdAt.toLocaleDateString("en-KE", { timeZone: "Africa/Nairobi" })}</small></td>
          <td>{o.customerName}<br /><small className="sample">+{o.phone} · {o.county}</small></td>
          <td>{o.items.map((i) => `${i.quantity.toLocaleString("en-KE")} × ${i.batch.code}`).join(", ")}<br /><b>{kes(o.totalKes)}</b></td>
          <td>{label(o.method)}{o.payments[0]?.receipt ? <><br /><small className="sample">{o.payments[0].receipt}</small></> : null}</td>
          <td>{o.farm ? o.farm.code : (
            <form action={linkOrderFarm} className="inline">
              <input type="hidden" name="orderId" value={o.id} />
              <select name="farmId" aria-label={`Farm for ${o.ref}`}>{farms.map((f) => <option key={f.id} value={f.id}>{f.code}</option>)}</select>
              <button className="ghost">Link</button>
            </form>)}
          </td>
          <td><b>{label(o.status)}</b>
            {(NEXT[o.status] ?? []).map((s) => (
              <form action={setOrderStatus} key={s} style={{ marginTop: 6 }}>
                <input type="hidden" name="orderId" value={o.id} /><input type="hidden" name="status" value={s} />
                <button className="ghost" style={{ minHeight: 36, padding: "4px 10px" }}>Mark {label(s).toLowerCase()}</button>
              </form>))}
          </td>
        </tr>))}
      </tbody>
    </table>
  );
}

export default function Page({ searchParams }: { searchParams: Search }) {
  return (
    <>
      <h1>Orders</h1>
      <p className="sample">Marking an order delivered records its seedlings as planted on the linked farm, so they show up in traceability.</p>
      <Suspense><Flash searchParams={searchParams} /></Suspense>
      <Orders />
    </>
  );
}
