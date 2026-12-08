import type { Metadata } from "next";
import SignupView, { signupMetadata } from "./view";
import { connection } from "next/server";

// Visitors outside India are rewritten to /usd/signup by proxy.ts.
export async function generateMetadata(): Promise<Metadata> {
  return signupMetadata("INR");
}

export default async function SignupPage() {
  // A strict page (lib/page-policy.ts): rendered per request so Next can put
  // this request's CSP nonce on its scripts. Never prerender it: static HTML
  // has no nonce and the strict CSP would block it.
  await connection();

  return <SignupView currency="INR" />;
}
