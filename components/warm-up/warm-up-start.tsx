"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { useWarmUpState } from "@/components/home/warm-up-cta";
import { WARM_UP_BUY_PATH, WARM_UP_NAME, WARM_UP_SIGNUP_HREF } from "@/lib/starter-offer";

/**
 * The /warm-up page's one button (owner, 27 Dec 2026). Not signed in: sign up,
 * then the Warm-up checkout. Signed in and eligible: the checkout. Signed in
 * and not eligible (already paid, or already used it): a plain line pointing
 * to pricing instead of a button that would only be refused.
 */
export function WarmUpStart({ location, dark = false }: { location: string; dark?: boolean }) {
  const state = useWarmUpState(true);
  if (state === "not_eligible") {
    return (
      <p className={`text-[15px] leading-6 ${dark ? "text-white/80" : "text-ink-2"}`}>
        {WARM_UP_NAME} is for new accounts, before their first top-up. Your account can use every GPU from your wallet:{" "}
        <Link href="/pricing" className={`font-medium underline underline-offset-4 ${dark ? "text-white" : "text-ink"}`}>
          see pricing
        </Link>
        .
      </p>
    );
  }
  // Unknown yet (server render): the sign-up link, which is right for most visitors
  // and still lands a signed-in visitor on the checkout.
  const href = state === "buy" ? WARM_UP_BUY_PATH : WARM_UP_SIGNUP_HREF;
  return (
    <TrackedLink
      href={href}
      event="offering_cta_click"
      params={{ offering: "starter_offer", label: "start_warm_up", location }}
      className="cf-press inline-flex min-h-14 shrink-0 items-center gap-3 rounded-full bg-[#fcd34d] pr-2 pl-6 whitespace-nowrap text-[16px] font-semibold text-ink transition hover:brightness-95"
    >
      Start {WARM_UP_NAME}
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-ink text-[#fcd34d]">
        <ArrowRight size={20} strokeWidth={2.4} />
      </span>
    </TrackedLink>
  );
}
