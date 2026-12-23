"use client";

import { ArrowRight } from "lucide-react";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { useWarmUpHref } from "@/components/home/warm-up-cta";
import type { Currency } from "@/lib/money";
import { starterHeadline, starterLimitedLine, WARM_UP_NAME, type StarterOffer } from "@/lib/starter-offer";

/**
 * One quiet line beside a full order (site review, 23 Dec 2026).
 *
 * The software pages and the blog's closing block lead with a builder order of
 * a few thousand rupees. On /pricing the owner called that "too much to ask"
 * (21 Dec 2026) and put the ready-made plans first; these pages had no way to
 * the smaller start at all. This line is that way, and nothing more: the page
 * keeps its one big action.
 *
 * The Warm-up's audience (not signed in, or signed in and never paid, while
 * the rate card lists it) sees the offer in the rate card's own words, linked
 * like every other Warm-up action (components/home/warm-up-cta.tsx). Everyone
 * else, and the server render, gets the ready-made plans on /pricing in the
 * same single row, so nothing moves when the browser finds out who is here.
 */
export function StartSmallLine({
  offer,
  currency,
  location,
  className = "",
}: {
  offer: StarterOffer | null;
  currency: Currency;
  /** Where the line sits, for the click event ("software_builder", "blog_cta"). */
  location: string;
  className?: string;
}) {
  const href = useWarmUpHref(offer != null);
  // An inline link, so a long offer line wraps like text on a phone; the
  // vertical padding keeps its tap height at 44 px.
  const link =
    "inline-block py-2.5 font-semibold text-ink underline decoration-rule-strong underline-offset-4 transition hover:decoration-ink";
  const arrow = "ml-1 inline-block align-[-2px]";
  return (
    <p className={`text-[14.5px] leading-6 text-ink-2 ${className}`}>
      {offer && href ? (
        <>
          <span>Want to try it first? </span>
          <TrackedLink
            href={href}
            event="offering_cta_click"
            params={{ offering: "starter_offer", label: "start_small", location }}
            className={link}
          >
            {WARM_UP_NAME}: {starterHeadline(offer, currency)}
            <ArrowRight size={16} strokeWidth={2.2} aria-hidden className={arrow} />
          </TrackedLink>
          <span className="block text-[13px] leading-5 text-ink-3 sm:ml-2 sm:inline">{starterLimitedLine(offer)}</span>
        </>
      ) : (
        <>
          <span>Prefer one fixed price? </span>
          <TrackedLink
            href="/pricing"
            event="offering_cta_click"
            params={{ offering: "plans", label: "ready_made_plans", location }}
            className={link}
          >
            See the ready-made plans and passes
            <ArrowRight size={16} strokeWidth={2.2} aria-hidden className={arrow} />
          </TrackedLink>
        </>
      )}
    </p>
  );
}
