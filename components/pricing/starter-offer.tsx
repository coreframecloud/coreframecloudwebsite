/**
 * The starter offer on /pricing (owner, 21 Dec 2026): 100 minutes on the RTX
 * 5070 for new accounts, in the page's currency only (one currency per
 * visitor). Drawn from the rate card's optional `starter_offer` block, which
 * the API sends only while the offer is on sale; absent = nothing rendered.
 * Bought signed in, from My Activity (the link opens its checkout there).
 */

import Link from "next/link";
import { formatMoney, type Currency } from "@/lib/money";
import { taxWords, type RateCard } from "@/lib/rate-card";
import { starterLimitedLine, starterOfferFor, warmUpFilesLine, warmUpTitle, WARM_UP_BUY_PATH } from "@/lib/starter-offer";

export function StarterOfferBand({ card, currency }: { card: RateCard | null; currency: Currency }) {
  const o = starterOfferFor(card?.starter_offer, currency);
  if (!o) return null;
  return (
    <section id="starter-offer" className="cf-band scroll-mt-20 px-5" data-cf-section="starter-offer" aria-labelledby="starter-offer-title">
      <div className="cf-page">
        <div className="cf-glass grid gap-6 p-5 sm:p-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-ink-2">{starterLimitedLine(o)}</p>
            <h2 id="starter-offer-title" className="cf-section-title mt-1">
              {warmUpTitle(o, currency)}
            </h2>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-[14px] leading-6 text-ink-2">
              <li>Use the {o.minutes} minutes within {o.days} days of buying. Unused minutes expire.</li>
              <li>Each session starts a fresh Windows that resets when it ends. My disk is not included.</li>
              {warmUpFilesLine(o) ? <li>{warmUpFilesLine(o)}</li> : null}
              <li>
                For new accounts, once. Your first top-up after it still gets
                {o.first_topup_bonus_percent > 0 ? ` ${o.first_topup_bonus_percent}% extra` : " its bonus"} and opens every GPU.
              </li>
            </ul>
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end">
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-display text-4xl font-bold tabular-nums text-ink">{formatMoney(o.price, currency)}</span>
              {o.list_value && o.list_value > o.price ? (
                <s className="text-[15px] tabular-nums text-ink-3">{formatMoney(o.list_value, currency)}</s>
              ) : null}
            </p>
            <p className="text-[13px] leading-5 text-ink-2">One payment, {taxWords(currency)}.</p>
            <Link
              href={WARM_UP_BUY_PATH}
              data-cf-cta="pricing_starter_offer_buy"
              className="flex min-h-[46px] w-full items-center justify-center rounded-full bg-ink px-6 text-[15px] font-semibold text-paper transition-[filter,transform] duration-150 hover:brightness-95 active:scale-[0.97] md:w-auto"
            >
              Get {o.minutes} minutes
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
