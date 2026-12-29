"use client";

/**
 * The first screen's one action on the home layouts under review (27 Dec 2026).
 * The same rule as components/home/warm-up-cta.tsx: The Warm-up for a visitor
 * who is not signed in or has never paid; everyone else gets the plain way to
 * pricing. Until the browser knows which, the space is held so nothing jumps.
 * The price and the words come from the live rate card (warmUpCta, warmUpSubline).
 */

import { ArrowRight } from "lucide-react";
import { TrackedLink } from "@/components/analytics/tracked-link";
import type { Currency } from "@/lib/money";
import { useWarmUpState } from "@/components/home/warm-up-cta";
import {
  warmUpCta,
  warmUpSubline,
  withArticle,
  starterLimitedLine,
  WARM_UP_BUY_PATH,
  WARM_UP_PAGE_PATH,
  WARM_UP_SIGNUP_HREF,
  type StarterOffer,
} from "@/lib/starter-offer";

export function WarmUpAction({
  offer,
  currency,
  location,
  align = "center",
  className = "",
}: {
  offer: StarterOffer | null;
  currency: Currency;
  /** Analytics location, e.g. "home_a_hero". */
  location: string;
  align?: "center" | "start";
  className?: string;
}) {
  const state = useWarmUpState(offer != null);
  const side = align === "center" ? "items-center text-center" : "items-start text-left";
  const href = state === "signup" ? WARM_UP_SIGNUP_HREF : state === "buy" ? WARM_UP_BUY_PATH : null;

  return (
    // Phones (owner 29 Dec 2026: "no one is going to read so much text"): the button and one short line.
    // The space is held at the size the offer takes, so the copy below never jumps when it arrives.
    <div className={`flex min-h-[76px] flex-col gap-2 sm:min-h-[124px] ${side} ${className}`}>
      {offer && href ? (
        <>
          <TrackedLink
            href={href}
            event="offering_cta_click"
            params={{ offering: "starter_offer", label: "warm_up", location }}
            // The hero's one magnetic action (app/motion.css, fine pointers only).
            data-cf-magnet=""
            className="cf-press inline-flex min-h-12 max-w-full items-center gap-3 rounded-[26px] bg-[#fcd34d] py-2 pr-2 pl-5 text-left text-[14px] leading-[1.3] font-semibold text-ink transition hover:brightness-95 sm:rounded-full sm:text-[16px]"
          >
            <span className="min-w-0 text-balance">
              {warmUpCta(offer, currency)}
            </span>
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-[#fcd34d]">
              <ArrowRight size={18} strokeWidth={2.4} />
            </span>
          </TrackedLink>
          <p className="hidden max-w-[34rem] text-[14px] leading-5 text-ink-2 text-balance sm:block">{warmUpSubline(offer)}</p>
          <p className="text-[13px] leading-5 text-ink-2">
            <span className="sm:hidden">{offer.minutes} minutes on {withArticle(offer.gpu_name)} ·{" "}</span>
            <span className="hidden sm:inline">{starterLimitedLine(offer)} ·{" "}</span>
            <TrackedLink
              href={WARM_UP_PAGE_PATH}
              event="offering_cta_click"
              params={{ offering: "starter_offer", label: "see_included", location }}
              className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
            >
              See what&apos;s included
            </TrackedLink>
          </p>
        </>
      ) : state === "not_eligible" ? (
        <TrackedLink
          href="/pricing"
          event="offering_cta_click"
          params={{ offering: "gpu", label: "see_pricing", location }}
          className="cfh-pill-dark min-h-12 px-7 text-[15px]"
        >
          See pricing
        </TrackedLink>
      ) : null}
    </div>
  );
}
