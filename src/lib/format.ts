export const kes = (n: number) => "KES " + n.toLocaleString("en-KE");
export const kg = (n: number) => n.toLocaleString("en-KE") + " kg";
export const monthYear = (d: Date) =>
  d.toLocaleDateString("en-KE", { month: "short", year: "numeric", timeZone: "Africa/Nairobi" });
export const market = (m: "LOCAL" | "EXPORT") => (m === "EXPORT" ? "Export" : "Local");

/** Normalise a Kenyan mobile number to 2547XXXXXXXX / 2541XXXXXXXX, or null. */
export function normalisePhone(raw: string): string | null {
  const d = raw.replace(/\D/g, "");
  const m = d.match(/^(?:254|0)?([17]\d{8})$/);
  return m ? "254" + m[1] : null;
}
