import { connection } from "next/server";
import { db } from "@/lib/db";

// Used by the host to check the site and database are up.
export async function GET() {
  await connection();
  try {
    await db.$queryRaw`SELECT 1`;
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}
