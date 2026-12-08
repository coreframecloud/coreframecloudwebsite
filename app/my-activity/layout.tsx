import type { Metadata } from "next";
import type { ReactNode } from "react";
import { connection } from "next/server";

/**
 * A signed-in account page (the page itself is a client component, so the
 * robots rule lives here). Nothing on it is for a search index; /login
 * already carries the same rule (SEO plan, 22 Oct 2026).
 */
export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default async function Layout({ children }: { children: ReactNode }) {
  // A strict page (lib/page-policy.ts): rendered per request so Next can put
  // this request's CSP nonce on its scripts. Never prerender it: static HTML
  // has no nonce and the strict CSP would block it.
  await connection();

  return children;
}
