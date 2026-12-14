import QRCode from "qrcode";

const CODE = /^(BAT|FRM|LOT)-[A-Z0-9-]{2,24}$/;

// Printable QR tag that opens the trace page for a batch, farm or lot code.
export async function GET(req: Request, ctx: { params: Promise<{ code: string }> }) {
  const code = (await ctx.params).code.toUpperCase();
  if (!CODE.test(code)) return new Response("Unknown code", { status: 404 });
  const base = process.env.SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : new URL(req.url).origin);
  const svg = await QRCode.toString(`${base}/trace/${code}`, { type: "svg", margin: 1, errorCorrectionLevel: "M" });
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400" } });
}
