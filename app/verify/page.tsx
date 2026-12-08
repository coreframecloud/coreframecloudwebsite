import type { Metadata } from "next";
import VerifyFlow from "./verify-flow";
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
    /* NO BACKGROUND FILL HERE. `.cf-aurora` is fixed at z-index -1 and body is
       already `bg-paper`; painting a colour on this wrapper would sit on top of
       the wash and leave the glass panel floating over flat white. */
    <div className="relative min-h-screen text-ink">
      <div className="cf-aurora" />
      <main className="relative flex min-h-screen items-center justify-center px-4 pt-16 pb-28 sm:py-24">
        <VerifyFlow />
      </main>
    </div>
  );
}
