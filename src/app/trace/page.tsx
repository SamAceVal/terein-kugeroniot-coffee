import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { TraceSearch } from "./search";

export const metadata: Metadata = { title: "Trace" };

async function Redirect({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const code = (await searchParams).code?.trim();
  if (code) redirect(`/trace/${encodeURIComponent(code.toUpperCase())}`);
  return null;
}

export default function Page({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  return (
    <>
      <Suspense><Redirect searchParams={searchParams} /></Suspense>
      <TraceSearch />
    </>
  );
}
