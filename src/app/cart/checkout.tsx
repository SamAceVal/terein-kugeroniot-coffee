"use client";

import { useActionState } from "react";
import Link from "next/link";
import { placeOrder, type CheckoutState } from "@/app/actions";
import { useCart } from "@/components/cart";
import { kes } from "@/lib/format";

const COUNTIES = ["Nyeri", "Kirinyaga", "Murang'a", "Kiambu", "Embu", "Meru", "Tharaka-Nithi", "Machakos", "Kisii", "Nyamira", "Bungoma", "Trans Nzoia", "Nandi", "Kericho", "Other"];

export function Checkout({ farms }: { farms: { code: string; name: string }[] }) {
  const { lines, remove } = useCart();
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, {});
  const subtotal = lines.reduce((a, l) => a + l.qty * l.priceKes, 0);
  const delivery = subtotal >= 50_000 ? 0 : 2_500;

  if (!lines.length) return <p>Your cart is empty. <Link href="/#seedlings">Browse seedlings</Link></p>;
  return (
    <>
      {lines.map((l) => (
        <div className="cline" key={l.code}>
          <span>{l.qty.toLocaleString("en-KE")} × {l.name}<br /><small className="sample">{l.code}</small></span>
          <span>{kes(l.qty * l.priceKes)} <button type="button" className="ghost" onClick={() => remove(l.code)} style={{ minHeight: 36, padding: "4px 10px", marginLeft: 6 }}>Remove</button></span>
        </div>
      ))}
      <div className="cline"><span>Delivery</span><span>{delivery ? kes(delivery) : "Free"}</span></div>
      <div className="cline"><b>Total</b><b>{kes(subtotal + delivery)}</b></div>
      <p className="sample">Delivery is free on orders over KES 50,000. Prices are confirmed on the server when you order.</p>

      <form action={action} style={{ marginTop: 16 }}>
        {state.error && <div className="err">{state.error}</div>}
        <input type="hidden" name="items" value={JSON.stringify(lines.map((l) => ({ code: l.code, qty: l.qty })))} />
        <label>Full name<input id="name" name="name" required autoComplete="name" /></label>
        <label>Phone (M-Pesa)<input id="phone" name="phone" required inputMode="tel" placeholder="0712 345 678" autoComplete="tel" /></label>
        <label>County<select id="county" name="county">{COUNTIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>Payment
          <select id="method" name="method">
            <option value="MPESA">M-Pesa (we send a payment prompt to your phone)</option>
            <option value="BANK_TRANSFER">Bank transfer</option>
            <option value="PAY_ON_COLLECTION">Pay on collection at the nursery</option>
          </select>
        </label>
        <label>Link these seedlings to a farm
          <select id="farm" name="farm">
            <option value="">New farm, I will register later</option>
            {farms.map((f) => <option key={f.code} value={f.code}>{f.name} ({f.code})</option>)}
          </select>
        </label>
        <button disabled={pending}>{pending ? "Placing order…" : "Place order"}</button>
      </form>
    </>
  );
}
