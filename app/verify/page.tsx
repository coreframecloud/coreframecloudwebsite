import type { Metadata } from "next";
import VerifyFlow from "./verify-flow";
import { FlowShell } from "@/components/flow/flow-shell";
import { connection } from "next/server";
import { ExplainerVideo } from "@/components/video/explainer-video";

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
    <FlowShell wide>
      {/* Desktop (owner, 30 Dec 2026): the walkthrough keeps playing on the right, from where it got to
          on the sign-up page, while the steps carry on on the left. Phones: the steps only. */}
      <div className="lg:grid lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:items-start lg:gap-x-20">
        <div className="lg:col-start-1">
          <VerifyFlow />
        </div>
        <ExplainerVideo
          video="first"
          currency="INR"
          where="verify"
          preload="metadata"
          className="hidden lg:sticky lg:top-6 lg:col-start-2 lg:block lg:self-start"
          widthClass="max-w-none lg:w-[min(460px,calc((100dvh-230px)*0.5625))]"
          caption="What happens next · 75 sec"
        />
      </div>
    </FlowShell>
  );
}
