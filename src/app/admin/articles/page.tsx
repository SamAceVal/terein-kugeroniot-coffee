import { Suspense } from "react";
import Link from "next/link";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/session";
import { deleteArticle, saveArticle } from "../actions";
import { Flash } from "../ui";
import { PHOTOS } from "@/lib/photos";

type SP = Promise<{ ok?: string; error?: string; edit?: string }>;

async function Articles({ searchParams }: { searchParams: SP }) {
  await requireStaff();
  const { edit } = await searchParams;
  const [articles, current] = await Promise.all([
    db.article.findMany({ orderBy: { createdAt: "desc" }, include: { _count: { select: { comments: true } } } }),
    edit ? db.article.findUnique({ where: { id: edit } }) : null,
  ]);
  return (
    <>
      <h2>{current ? `Edit “${current.title}”` : "Write an article"}</h2>
      <form action={saveArticle} key={current?.id ?? "new"}>
        {current && <input type="hidden" name="id" value={current.id} />}
        <label>Title<input id="aTitle" name="title" required maxLength={160} defaultValue={current?.title} /></label>
        <label>Summary (shown in the list and at the top)<textarea id="aExcerpt" name="excerpt" required maxLength={400} rows={2} defaultValue={current?.excerpt} /></label>
        <label>Article (leave a blank line between paragraphs)<textarea id="aBody" name="body" required rows={14} defaultValue={current?.body} /></label>
        <label>Cover photo
          <select id="aCover" name="coverImage" defaultValue={current?.coverImage ?? ""}>
            <option value="">None</option>
            {Object.entries(PHOTOS).map(([k, p]) => <option key={k} value={k}>{p.alt}</option>)}
          </select>
        </label>
        <label>Author<input id="aAuthor" name="author" required maxLength={80} defaultValue={current?.author ?? "Terein Kugeroniot team"} /></label>
        <label style={{ display: "flex", gap: 8, alignItems: "center" }}><input type="checkbox" name="published" id="aPublished" defaultChecked={current?.published} style={{ width: 22, minHeight: 22 }} /> Published</label>
        <button>Save</button> {current && <Link href="/admin/articles" style={{ marginLeft: 12 }}>Cancel</Link>}
      </form>
      <h2 style={{ marginTop: 32 }}>All articles</h2>
      <table className="stack">
        <thead><tr><th>Title</th><th>Status</th><th>Comments</th><th></th></tr></thead>
        <tbody>{articles.map((a) => (
          <tr key={a.id}>
            <td>{a.published ? <Link href={`/stories/${a.slug}`}>{a.title}</Link> : a.title}</td>
            <td>{a.published ? "Published" : "Draft"}</td><td>{a._count.comments}</td>
            <td style={{ display: "flex", gap: 6 }}>
              <Link className="btn ghost" href={`/admin/articles?edit=${a.id}`} style={{ minHeight: 36, padding: "4px 10px" }}>Edit</Link>
              <form action={deleteArticle}><input type="hidden" name="id" value={a.id} /><button className="ghost" style={{ minHeight: 36, padding: "4px 10px" }}>Delete</button></form>
            </td>
          </tr>))}
        </tbody>
      </table>
    </>
  );
}

export default function Page({ searchParams }: { searchParams: SP }) {
  return (<><h1>Articles</h1><Suspense><Flash searchParams={searchParams} /></Suspense><Articles searchParams={searchParams} /></>);
}
