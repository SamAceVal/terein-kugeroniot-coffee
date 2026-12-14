import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { isStaff } from "@/lib/session";
import { logout } from "./actions";

export const metadata: Metadata = { title: "Staff", robots: { index: false } };

const LINKS = [["/admin", "Overview"], ["/admin/orders", "Orders"], ["/admin/batches", "Seedling batches"], ["/admin/farms", "Farms and plantings"], ["/admin/lots", "Harvest lots"], ["/admin/sales", "Sales"], ["/admin/feedback", "Feedback"], ["/admin/articles", "Articles"]];

async function StaffNav() {
  if (!(await isStaff())) return null;
  return (
    <nav className="filters" aria-label="Staff">
      {LINKS.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
      <form action={logout} style={{ marginLeft: "auto" }}><button className="ghost">Sign out</button></form>
    </nav>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="band admin"><div className="wrap">
      <Suspense><StaffNav /></Suspense>
      <Suspense fallback={<p>Loading…</p>}>{children}</Suspense>
    </div></div>
  );
}
