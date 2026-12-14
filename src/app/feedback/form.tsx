"use client";

import { useActionState } from "react";
import { submitReview, type FeedbackState } from "@/app/actions";

export function ReviewForm({ code = "" }: { code?: string }) {
  const [state, action, pending] = useActionState<FeedbackState, FormData>(submitReview, {});
  if (state.done) return <div className="ok">Thank you for your feedback. It will appear on the site once our team has checked it.</div>;
  return (
    <form action={action} className="formgrid">
      {state.error && <div className="err" style={{ gridColumn: "1 / -1" }}>{state.error}</div>}
      <label>Your name<input id="rName" name="authorName" required maxLength={80} /></label>
      <label>I am a
        <select id="rRole" name="role"><option value="FARMER">Farmer</option><option value="CUSTOMER">Seedling customer</option><option value="BUYER">Coffee buyer</option></select>
      </label>
      <label>County or country (optional)<input id="rCounty" name="county" maxLength={40} /></label>
      <label>About
        <select id="rSubject" name="subject">
          <option value="SEEDLINGS">Seedlings</option><option value="FARMER_SUPPORT">Farmer support</option><option value="DELIVERY">Delivery and service</option>
          <option value="COFFEE">Coffee quality</option><option value="GENERAL">General</option>
        </select>
      </label>
      <label>Rating
        <select id="rRating" name="rating" defaultValue="5">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>)}</select>
      </label>
      <label>Batch, farm or lot code (optional)<input id="rCode" name="code" defaultValue={code} placeholder="e.g. BAT-2406-BT" maxLength={30} /></label>
      <label style={{ gridColumn: "1 / -1" }}>Your feedback<textarea id="rBody" name="body" required minLength={10} maxLength={2000} rows={5} /></label>
      <label style={{ gridColumn: "1 / -1" }}>Phone or email (optional, only our team sees it)<input id="rContact" name="contact" maxLength={120} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
      <div><button disabled={pending}>{pending ? "Sending…" : "Send feedback"}</button></div>
    </form>
  );
}
