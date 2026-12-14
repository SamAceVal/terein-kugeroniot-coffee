"use client";

import { useActionState } from "react";
import { submitComment, type FeedbackState } from "@/app/actions";

export function CommentForm({ articleId }: { articleId: string }) {
  const [state, action, pending] = useActionState<FeedbackState, FormData>(submitComment, {});
  if (state.done) return <div className="ok">Thank you. Your comment will appear once our team has checked it.</div>;
  return (
    <form action={action}>
      {state.error && <div className="err">{state.error}</div>}
      <input type="hidden" name="articleId" value={articleId} />
      <label>Your name<input id="cName" name="name" required maxLength={80} /></label>
      <label>I am a (optional)
        <select id="cRole" name="role"><option value="">Prefer not to say</option><option value="FARMER">Farmer</option><option value="CUSTOMER">Seedling customer</option><option value="BUYER">Coffee buyer</option></select>
      </label>
      <label>Comment<textarea id="cBody" name="body" required maxLength={1500} rows={4} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
      <button disabled={pending}>{pending ? "Sending…" : "Post comment"}</button>
    </form>
  );
}
