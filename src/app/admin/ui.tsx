import type { ReactNode } from "react";

export type Search = Promise<{ ok?: string; error?: string }>;

export async function Flash({ searchParams }: { searchParams: Search }) {
  const { ok, error } = await searchParams;
  if (error) return <div className="err" role="alert">{error}</div>;
  if (ok) return <div className="ok" role="status">{ok}</div>;
  return null;
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return <label>{label}{children}{hint && <small className="sample" style={{ display: "block", fontWeight: 400 }}>{hint}</small>}</label>;
}

export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Nairobi" });
