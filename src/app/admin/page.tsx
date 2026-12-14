import Link from "next/link";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/session";
import { kes, kg } from "@/lib/format";

export default async function Page() {
  await requireStaff();
  const [open, batches, farms, lots, requests] = await Promise.all([
    db.order.findMany({ where: { status: { in: ["PENDING_PAYMENT", "PAID", "READY"] } }, orderBy: { createdAt: "desc" }, take: 8 }),
    db.seedlingBatch.aggregate({ _sum: { stock: true } }),
    db.farm.count(),
    db.harvestLot.aggregate({ _sum: { availableKg: true }, _count: true }),
    db.sampleRequest.findMany({ include: { lot: true }, orderBy: { createdAt: "desc" }, take: 10 }),
  ]);
  const waiting = (await db.review.count({ where: { status: "PENDING" } })) + (await db.articleComment.count({ where: { status: "PENDING" } }));
  return (
    <>
      <h1>Overview</h1>
      <div className="stats">
        <div><b>{open.length}</b>open orders</div>
        <div><b>{(batches._sum.stock ?? 0).toLocaleString("en-KE")}</b>seedlings in stock</div>
        <div><b>{farms}</b>registered farms</div>
        <div><b>{kg(lots._sum.availableKg ?? 0)}</b>green coffee unsold</div>
        <div><b>{waiting}</b><Link href="/admin/feedback">feedback waiting for approval</Link></div>
      </div>
      <h2>Open orders</h2>
      {open.length ? open.map((o) => (
        <div className="cline" key={o.id}><span>{o.ref} · {o.customerName} · {o.county}</span><span>{kes(o.totalKes)} · {o.status.replace("_", " ").toLowerCase()}</span></div>
      )) : <p>No open orders.</p>}
      <p><Link href="/admin/orders">Manage orders</Link></p>
      <h2 style={{ marginTop: 32 }}>Sample and reservation requests</h2>
      <div className="scroll"><table className="stack">
        <thead><tr><th>Date</th><th>Lot</th><th>Company</th><th>Email</th><th>Destination</th><th>Request</th></tr></thead>
        <tbody>{requests.map((r) => (
          <tr key={r.id}>
            <td>{r.createdAt.toLocaleDateString("en-KE", { timeZone: "Africa/Nairobi" })}</td><td>{r.lot.code}</td><td>{r.company}</td>
            <td><a href={`mailto:${r.email}`}>{r.email}</a></td><td>{r.destination}</td><td>{r.kind === "sample" ? "Sample" : `Reserve ${kg(r.kg)}`}</td>
          </tr>))}
        </tbody>
      </table></div>
      {!requests.length && <p>No requests yet.</p>}
    </>
  );
}
