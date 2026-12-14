"use client";

import { useActionState } from "react";
import { requestSample, type SampleState } from "@/app/actions";

export function SampleForm({ lot }: { lot: string }) {
  const [state, action, pending] = useActionState<SampleState, FormData>(requestSample, {});
  if (state.done) return <div className="ok">Thank you. We will reply by email with a quote and shipping options.</div>;
  return (
    <form action={action}>
      {state.error && <div className="err">{state.error}</div>}
      <input type="hidden" name="lot" value={lot} />
      <label>Company<input id="company" name="company" required /></label>
      <label>Email<input id="email" name="email" type="email" required /></label>
      <label>Destination
        <select id="destination" name="destination">
          {["Kenya (local)", "Europe", "North America", "Asia", "Middle East", "Africa (outside Kenya)"].map((d) => <option key={d}>{d}</option>)}
        </select>
      </label>
      <label>Request
        <select id="kind" name="kind"><option value="sample">300 g pre-shipment sample</option><option value="reserve">Reserve volume</option></select>
      </label>
      <label>Volume (kg)<input id="kg" name="kg" type="number" min={60} step={60} defaultValue={600} /></label>
      <button disabled={pending}>{pending ? "Sending…" : "Send request"}</button>
    </form>
  );
}
