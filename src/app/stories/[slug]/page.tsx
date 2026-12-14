import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { Paragraphs, ROLE_LABEL } from "@/components/reviews";
import { Photo } from "@/components/photo";
import { isPhoto } from "@/lib/photos";
import { CommentForm } from "./comment-form";

const fmt = (d: Date) => d.toLocaleDateString("en-KE", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Nairobi" });

async function Article({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const slug = (await params).slug;
  const a = await db.article.findFirst({
    where: { slug, published: true },
    include: { comments: { where: { status: "APPROVED" }, orderBy: { createdAt: "asc" } } },
  });
  if (!a) notFound();
  return (
    <article className="narrow">
      <p className="sample"><Link href="/stories">Stories and guides</Link> · {a.publishedAt && fmt(a.publishedAt)} · {a.author}</p>
      <h1>{a.title}</h1>
      <p style={{ fontSize: 18 }}><b>{a.excerpt}</b></p>
      {isPhoto(a.coverImage) && <Photo name={a.coverImage} preload sizes="(max-width: 700px) 100vw, 640px" className="article-photo" />}
      <Paragraphs text={a.body} />
      <section style={{ marginTop: 40 }}>
        <h2>Comments</h2>
        {a.comments.length ? a.comments.map((c) => (
          <div className="cline" key={c.id} style={{ display: "block" }}>
            <b>{c.name}</b>{c.role ? ` · ${ROLE_LABEL[c.role]}` : ""} <small className="sample">{fmt(c.createdAt)}</small>
            <p style={{ margin: "4px 0 0", whiteSpace: "pre-line" }}>{c.body}</p>
          </div>)) : <p>No comments yet.</p>}
        <h3 style={{ marginTop: 24 }}>Leave a comment</h3>
        <CommentForm articleId={a.id} />
      </section>
    </article>
  );
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <div className="band"><div className="wrap"><Suspense fallback={<p>Loading…</p>}><Article params={params} /></Suspense></div></div>;
}
