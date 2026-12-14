import { db } from "@/lib/db";

const lotInclude = {
  farm: true,
  batches: { include: { batch: { include: { variety: true } } } },
  sales: { include: { buyer: true }, orderBy: { soldOn: "asc" as const } },
};

export type TraceStage = 0 | 1 | 2; // which link the code points at: batch, farm, lot

/** Resolve a BAT-, FRM- or LOT- code to the full chain around it, or null. */
export async function resolveTrace(raw: string) {
  const code = raw.trim().toUpperCase();
  if (code.startsWith("LOT-")) {
    const lot = await db.harvestLot.findUnique({ where: { code }, include: lotInclude });
    if (!lot) return null;
    return {
      code, stage: 2 as TraceStage,
      batches: lot.batches.map((b) => b.batch),
      farms: [lot.farm],
      lots: [lot],
    };
  }
  if (code.startsWith("FRM-")) {
    const farm = await db.farm.findUnique({
      where: { code },
      include: { plantings: { include: { batch: { include: { variety: true } } } }, lots: { include: lotInclude, orderBy: { harvestedOn: "desc" } } },
    });
    if (!farm) return null;
    return { code, stage: 1 as TraceStage, batches: farm.plantings.map((p) => p.batch), farms: [farm], lots: farm.lots };
  }
  if (code.startsWith("BAT-")) {
    const batch = await db.seedlingBatch.findUnique({
      where: { code },
      include: { variety: true, plantings: { include: { farm: true } }, lots: { include: { lot: { include: lotInclude } } } },
    });
    if (!batch) return null;
    return { code, stage: 0 as TraceStage, batches: [batch], farms: batch.plantings.map((p) => p.farm), lots: batch.lots.map((l) => l.lot) };
  }
  return null;
}
