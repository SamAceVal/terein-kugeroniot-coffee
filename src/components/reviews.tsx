import type { Review } from "@/generated/prisma/client";

export const ROLE_LABEL = { FARMER: "Farmer", CUSTOMER: "Seedling customer", BUYER: "Coffee buyer" } as const;
export const SUBJECT_LABEL = { SEEDLINGS: "Seedlings", FARMER_SUPPORT: "Farmer support", DELIVERY: "Delivery and service", COFFEE: "Coffee quality", GENERAL: "General" } as const;

export function Stars({ n }: { n: number }) {
  return <span className="stars" aria-label={`${n} out of 5`}>{"★".repeat(n)}<span aria-hidden="true">{"★".repeat(5 - n)}</span></span>;
}

export function ReviewCard({ r }: { r: Review }) {
  return (
    <figure className="card review">
      <Stars n={r.rating} />
      <blockquote>{r.body}</blockquote>
      <figcaption><b>{r.authorName}</b> · {ROLE_LABEL[r.role]}{r.county ? `, ${r.county}` : ""} <span className="tag">{SUBJECT_LABEL[r.subject]}</span></figcaption>
      {r.staffReply && <p className="reply"><b>Our reply:</b> {r.staffReply}</p>}
    </figure>
  );
}

/** Plain-text article body: blank lines separate paragraphs, nothing is parsed as HTML. */
export function Paragraphs({ text }: { text: string }) {
  return <>{text.split(/\n\s*\n/).map((p, i) => <p key={i}>{p.trim()}</p>)}</>;
}
