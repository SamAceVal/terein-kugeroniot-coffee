import { db } from "@/lib/db";

const COUNTY: Record<string, string> = {
  Nyeri: "NY", Kirinyaga: "KR", "Murang'a": "MU", Kiambu: "KB", Embu: "EM", Meru: "ME", "Tharaka-Nithi": "TN",
  Machakos: "MC", Kisii: "KS", Nyamira: "NM", Bungoma: "BG", "Trans Nzoia": "TZ", Nandi: "ND", Kericho: "KC",
};
export const COUNTIES = Object.keys(COUNTY);
export const countyCode = (county: string) => COUNTY[county] ?? county.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase().padEnd(2, "X");

/** Next free code with a numeric suffix, e.g. FRM-NY-032 or LOT-NY-25-015. */
async function nextNumbered(prefix: string, find: (p: string) => Promise<{ code: string }[]>) {
  const rows = await find(prefix);
  const max = rows.reduce((m, r) => Math.max(m, parseInt(r.code.slice(prefix.length)) || 0), 0);
  return prefix + String(max + 1).padStart(3, "0");
}

export const nextFarmCode = (county: string) =>
  nextNumbered(`FRM-${countyCode(county)}-`, (p) => db.farm.findMany({ where: { code: { startsWith: p } }, select: { code: true } }));

export const nextLotCode = (county: string, harvestedOn: Date) =>
  nextNumbered(`LOT-${countyCode(county)}-${String(harvestedOn.getFullYear()).slice(2)}-`, (p) =>
    db.harvestLot.findMany({ where: { code: { startsWith: p } }, select: { code: true } }));

/** BAT-YYMM-VAR, with -2, -3 ... if that month already has a batch of the variety. */
export async function nextBatchCode(varietyName: string, sownOn: Date) {
  const v = varietyName.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 4);
  const base = `BAT-${String(sownOn.getFullYear()).slice(2)}${String(sownOn.getMonth() + 1).padStart(2, "0")}-${v}`;
  const taken = await db.seedlingBatch.count({ where: { code: { startsWith: base } } });
  return taken ? `${base}-${taken + 1}` : base;
}

/** Parse a yyyy-mm-dd form value as a Nairobi date. */
export const kenyaDate = (s: string) => new Date(`${s}T00:00:00+03:00`);
