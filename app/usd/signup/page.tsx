import type { Metadata } from "next";
import SignupView, { signupMetadata } from "@/app/signup/view";
import { connection } from "next/server";

// /signup for a visitor outside India: proxy.ts rewrites to this path, so the
// browser (and the canonical) stay on the public URL. A direct hit on
// /usd/signup is redirected by proxy.ts.
export async function generateMetadata(): Promise<Metadata> {
  return signupMetadata("USD");
}

export default async function SignupPageUsd() {
  // A strict page (lib/page-policy.ts): rendered per request so Next can put
  // this request's CSP nonce on its scripts. Never prerender it: static HTML
  // has no nonce and the strict CSP would block it.
  await connection();

  return <SignupView currency="USD" />;
}
