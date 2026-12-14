import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { Photo } from "@/components/photo";
import { isPhoto } from "@/lib/photos";

export const metadata: Metadata = { title: "Stories and guides" };

async function List() {
  await connection();
  const articles = await db.article.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, include: { _count: { select: { comments: { where: { status: "APPROVED" } } } } } });
  if (!articles.length) return <p>No articles yet.</p>;
  return (
    <div className="grid">
      {articles.map((a) => (
        <article className="card" key={a.id}>
          {isPhoto(a.coverImage) && <Photo name={a.coverImage} sizes="(max-width: 760px) 100vw, 33vw" className="card-photo" />}
          <small className="sample">{a.publishedAt?.toLocaleDateString("en-KE", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Nairobi" })} · {a.author}</small>
          <h3><Link href={`/stories/${a.slug}`}>{a.title}</Link></h3>
          <p style={{ margin: 0 }}>{a.excerpt}</p>
          <div className="row"><Link href={`/stories/${a.slug}`}>Read</Link><span className="sample">{a._count.comments} comment{a._count.comments === 1 ? "" : "s"}</span></div>
        </article>
      ))}
    </div>
  );
}

export default function Page() {
  return (
    <>
      <div className="band alt"><div className="wrap split-photo">
        <div>
          <h1>Stories and guides</h1>
          <p>Planting guides, farm stories and news from the nursery to the market.</p>
        </div>
        <Photo name="farmer-picking" preload sizes="(max-width: 760px) 100vw, 40vw" className="side-photo" />
      </div></div>
      <div className="band"><div className="wrap"><Suspense fallback={<p>Loading…</p>}><List /></Suspense></div></div>
    </>
  );
}
