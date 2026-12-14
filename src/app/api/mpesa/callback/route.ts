import { db } from "@/lib/db";
import type { StkCallback } from "@/lib/mpesa";

// Safaricom posts the STK push result here. The callback is unauthenticated,
// so it must carry our secret token and match a CheckoutRequestID we created.
export async function POST(req: Request) {
  const expected = process.env.MPESA_CALLBACK_TOKEN;
  if (expected && new URL(req.url).searchParams.get("token") !== expected) {
    return Response.json({ ResultCode: 1, ResultDesc: "Rejected" }, { status: 403 });
  }
  const body = (await req.json().catch(() => null)) as StkCallback | null;
  const cb = body?.Body?.stkCallback;
  if (!cb?.CheckoutRequestID) return Response.json({ ResultCode: 1, ResultDesc: "Bad request" }, { status: 400 });

  const payment = await db.payment.findUnique({ where: { checkoutRequestId: cb.CheckoutRequestID } });
  if (!payment || payment.status !== "PENDING") return Response.json({ ResultCode: 0, ResultDesc: "Accepted" });

  const ok = cb.ResultCode === 0;
  const receipt = cb.CallbackMetadata?.Item.find((i) => i.Name === "MpesaReceiptNumber")?.Value;
  const paid = Number(cb.CallbackMetadata?.Item.find((i) => i.Name === "Amount")?.Value ?? 0);
  const success = ok && paid >= payment.amountKes;

  await db.$transaction([
    db.payment.update({
      where: { id: payment.id },
      data: { status: success ? "SUCCESS" : "FAILED", receipt: receipt ? String(receipt) : null, resultDesc: cb.ResultDesc },
    }),
    db.order.update({ where: { id: payment.orderId }, data: { status: success ? "PAID" : "FAILED" } }),
  ]);
  return Response.json({ ResultCode: 0, ResultDesc: "Accepted" });
}
