// M-Pesa Daraja STK push ("Lipa na M-Pesa Online").
// Without MPESA_CONSUMER_KEY the client runs in demo mode and never contacts Safaricom.

const BASE = process.env.MPESA_ENV === "production" ? "https://api.safaricom.co.ke" : "https://sandbox.safaricom.co.ke";

/** Public base URL: SITE_URL, or the production domain Vercel provides. */
export function siteUrl() {
  if (process.env.SITE_URL) return process.env.SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  throw new Error("SITE_URL is not set");
}

export const mpesaConfigured = () => Boolean(process.env.MPESA_CONSUMER_KEY && process.env.MPESA_CONSUMER_SECRET && process.env.MPESA_PASSKEY);

/** Daraja timestamp, YYYYMMDDHHmmss in Nairobi time. */
function timestamp(now = new Date()) {
  const eat = new Date(now.getTime() + 3 * 60 * 60 * 1000);
  return eat.toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);
}

async function token() {
  const auth = Buffer.from(`${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`).toString("base64");
  const res = await fetch(`${BASE}/oauth/v1/generate?grant_type=client_credentials`, { headers: { Authorization: `Basic ${auth}` }, cache: "no-store" });
  if (!res.ok) throw new Error(`M-Pesa auth failed: ${res.status}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

export type StkResult = { merchantRequestId: string; checkoutRequestId: string; demo: boolean };

export async function stkPush(opts: { phone: string; amount: number; reference: string; description: string }): Promise<StkResult> {
  if (!mpesaConfigured()) {
    const id = `DEMO-${opts.reference}-${Date.now()}`;
    return { merchantRequestId: id, checkoutRequestId: id, demo: true };
  }
  const shortcode = process.env.MPESA_SHORTCODE!;
  const ts = timestamp();
  const password = Buffer.from(shortcode + process.env.MPESA_PASSKEY + ts).toString("base64");
  const callback = new URL("/api/mpesa/callback", siteUrl());
  if (process.env.MPESA_CALLBACK_TOKEN) callback.searchParams.set("token", process.env.MPESA_CALLBACK_TOKEN);

  const res = await fetch(`${BASE}/mpesa/stkpush/v1/processrequest`, {
    method: "POST",
    cache: "no-store",
    headers: { Authorization: `Bearer ${await token()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: ts,
      TransactionType: "CustomerPayBillOnline",
      Amount: Math.ceil(opts.amount),
      PartyA: opts.phone,
      PartyB: shortcode,
      PhoneNumber: opts.phone,
      CallBackURL: callback.toString(),
      AccountReference: opts.reference.slice(0, 12),
      TransactionDesc: opts.description.slice(0, 13),
    }),
  });
  const body = (await res.json()) as { MerchantRequestID?: string; CheckoutRequestID?: string; ResponseCode?: string; errorMessage?: string };
  if (!res.ok || body.ResponseCode !== "0" || !body.CheckoutRequestID) {
    throw new Error(`M-Pesa STK push failed: ${body.errorMessage ?? res.status}`);
  }
  return { merchantRequestId: body.MerchantRequestID!, checkoutRequestId: body.CheckoutRequestID, demo: false };
}

/** Shape of the callback Safaricom POSTs to CallBackURL. */
export type StkCallback = {
  Body: {
    stkCallback: {
      MerchantRequestID: string;
      CheckoutRequestID: string;
      ResultCode: number;
      ResultDesc: string;
      CallbackMetadata?: { Item: { Name: string; Value?: string | number }[] };
    };
  };
};
