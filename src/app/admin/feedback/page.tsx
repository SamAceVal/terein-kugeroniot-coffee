import { Suspense } from "react";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/session";
import { ROLE_LABEL, SUBJECT_LABEL, Stars } from "@/components/reviews";
import { moderateComment, moderateReview } from "../actions";
import { Flash, type Search } from "../ui";

const fmt = (d: Date) => d.toLocaleDateString("en-KE", { timeZone: "Africa/Nairobi" });

function Act({ action, id, value, label, ghost = true }: { action: (f: FormData) => Promise<void>; id: string; value: string; label: string; ghost?: boolean }) {
  return (
    <form action={action} style={{ display: "inline" }}>
      <input type="hidden" name="id" value={id} /><input type="hidden" name="action" value={value} />
      <button className={ghost ? "ghost" : undefined} style={{ minHeight: 36, padding: "4px 10px" }}>{label}</button>
    </form>
  );
}

async function Queue() {
  await requireStaff();
  const [reviews, comments] = await Promise.all([
    db.review.findMany({ where: { status: { not: "REJECTED" } }, include: { batch: true, farm: true, lot: true }, orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: 100 }),
    db.articleComment.findMany({ where: { status: "PENDING" }, include: { article: true }, orderBy: { createdAt: "asc" } }),
  ]);
  const pending = reviews.filter((r) => r.status === "PENDING");
  return (
    <>
      <div className="stats"><div><b>{pending.length}</b>reviews waiting</div><div><b>{comments.length}</b>comments waiting</div></div>
      <h2>Reviews</h2>
      {reviews.map((r) => (
        <div className="card" key={r.id} style={{ marginBottom: 12 }}>
          <div className="tags">
            <span className={`tag ${r.status === "PENDING" ? "r" : ""}`}>{r.status === "PENDING" ? "Waiting" : r.featured ? "Published, on home page" : "Published"}</span>
            <span className="tag">{SUBJECT_LABEL[r.subject]}</span>
            {(r.batch || r.farm || r.lot) && <span className="tag">{r.batch?.code ?? r.farm?.code ?? r.lot?.code}</span>}
          </div>
          <Stars n={r.rating} />
          <p style={{ margin: 0, whiteSpace: "pre-line" }}>{r.body}</p>
          <small className="sample">{r.authorName} · {ROLE_LABEL[r.role]}{r.county ? `, ${r.county}` : ""} · {fmt(r.createdAt)}{r.contact ? ` · contact: ${r.contact}` : ""}</small>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {r.status === "PENDING" && <Act action={moderateReview} id={r.id} value="approve" label="Approve" ghost={false} />}
            {r.featured ? <Act action={moderateReview} id={r.id} value="unfeature" label="Remove from home page" /> : <Act action={moderateReview} id={r.id} value="feature" label="Approve and show on home page" />}
            <Act action={moderateReview} id={r.id} value="reject" label={r.status === "PENDING" ? "Reject" : "Unpublish"} />
          </div>
          <form action={moderateReview} className="inline">
            <input type="hidden" name="id" value={r.id} /><input type="hidden" name="action" value="reply" />
            <input name="staffReply" defaultValue={r.staffReply ?? ""} placeholder="Public reply (optional)" aria-label="Public reply" style={{ maxWidth: "none", flex: "1 1 240px" }} />
            <button className="ghost" style={{ minHeight: 36, padding: "4px 10px" }}>Save reply</button>
          </form>
        </div>))}
      {!reviews.length && <p>No reviews yet.</p>}
      <h2 style={{ marginTop: 32 }}>Article comments waiting</h2>
      {comments.map((c) => (
        <div className="card" key={c.id} style={{ marginBottom: 12 }}>
          <small className="sample">On “{c.article.title}” · {c.name}{c.role ? ` · ${ROLE_LABEL[c.role]}` : ""} · {fmt(c.createdAt)}</small>
          <p style={{ margin: 0, whiteSpace: "pre-line" }}>{c.body}</p>
          <div style={{ display: "flex", gap: 6 }}>
            <Act action={moderateComment} id={c.id} value="approve" label="Approve" ghost={false} />
            <Act action={moderateComment} id={c.id} value="reject" label="Reject" />
          </div>
        </div>))}
      {!comments.length && <p>Nothing waiting.</p>}
    </>
  );
}

export default function Page({ searchParams }: { searchParams: Search }) {
  return (<><h1>Feedback and comments</h1><p className="sample">Nothing from the public appears on the site until it is approved here.</p><Suspense><Flash searchParams={searchParams} /></Suspense><Queue /></>);
}
