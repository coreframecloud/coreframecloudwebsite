import type { Metadata } from "next";
import { connection } from "next/server";

/**
 * Signed-in screens. Client components cannot export metadata, so this layout
 * does it: without it the page inherited the homepage title and description
 * and was indexable, which put an empty account shell in search results.
 */
export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  // A strict page (lib/page-policy.ts): rendered per request so Next can put
  // this request's CSP nonce on its scripts. Never prerender it: static HTML
  // has no nonce and the strict CSP would block it.
  await connection();

  return children;
}
