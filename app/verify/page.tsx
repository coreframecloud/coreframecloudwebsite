import type { Metadata } from "next";
import VerifyFlow from "./verify-flow";
import { FlowShell } from "@/components/flow/flow-shell";
import { connection } from "next/server";

export const metadata: Metadata = {
  title: "Finish Sign-up",
  description:
    "Confirm your email and mobile number to finish creating your Coreframe Cloud account.",
  alternates: { canonical: "/verify" },
  robots: { index: false, follow: false },
};

export default async function VerifyPage() {
  // A strict page (lib/page-policy.ts): rendered per request so Next can put
  // this request's CSP nonce on its scripts. Never prerender it: static HTML
  // has no nonce and the strict CSP would block it.
  await connection();

  return (
    <FlowShell>
      <VerifyFlow />
    </FlowShell>
  );
}
