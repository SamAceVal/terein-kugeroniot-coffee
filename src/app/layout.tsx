import type { Metadata } from "next";
import { Familjen_Grotesk, Inter } from "next/font/google";
import Link from "next/link";
import { CartButton, CartProvider } from "@/components/cart";
import { isDemo } from "@/lib/demo";
import "./globals.css";

const head = Familjen_Grotesk({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-head" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: { default: "Terein Kugeroniot Coffee", template: "%s · Terein Kugeroniot Coffee" },
  description: "Certified coffee seedlings, traced from nursery to farm to the beans sold in Kenya and abroad.",
  // Keep the demo out of search results.
  ...(isDemo() ? { robots: { index: false, follow: false } } : {}),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${head.variable} ${body.variable}`}>
      <body>
        <CartProvider>
          {isDemo() && (
            <div className="demo-banner" role="note">
              <b>Demo site.</b> Farms, batches and buyers are sample data. No real payments are taken.
            </div>
          )}
          <header className="site-header">
            <div className="wrap">
              <Link className="logo" href="/">
                <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><ellipse cx="13" cy="13" rx="8" ry="11" fill="#c4122f" /><path d="M13 3c-3 6 3 14 0 20" stroke="#7a0a1c" strokeWidth="2" fill="none" /></svg>
                Terein Kugeroniot Coffee
              </Link>
              <nav>
                <Link href="/#seedlings">Seedlings</Link>
                <Link href="/farms">Farms</Link>
                <Link href="/trace">Trace</Link>
                <Link href="/buyers">Buy beans</Link>
                <Link href="/stories">Stories</Link>
                <Link href="/feedback">Feedback</Link>
              </nav>
              <CartButton />
            </div>
          </header>
          <main>{children}</main>
          <footer className="band site-footer">
            <div className="wrap">
              <div><b style={{ color: "#fff" }}>Terein Kugeroniot Coffee</b><br />Seedlings, farms and beans, traced.</div>
              <div>Pay with M-Pesa, bank transfer or on collection.<br /><Link href="/credits">Photo credits</Link></div>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
