import type { Metadata } from "next";
import type { ReactNode } from "react";
import { connection } from "next/server";

/**
 * /checkout?buy=<plan>[&card=<slug>]: pay for one ready-made plan (owner,
 * 21 Dec 2026: buy in place from /pricing). Nothing here is for a search index.
 */
export const metadata: Metadata = {
  title: "Checkout",
  description: "Pay for your Coreframe plan.",
  robots: { index: false, follow: false, nocache: true },
};

export default async function Layout({ children }: { children: ReactNode }) {
  // A strict page (lib/page-policy.ts): Razorpay only ever opens on one. Rendered
  // per request so Next can put this request's CSP nonce on its scripts. Never
  // prerender it: static HTML has no nonce and the strict CSP would block it.
  await connection();
  return children;
}
