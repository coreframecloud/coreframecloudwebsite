/**
 * Passes on /pricing (gpu-product-1110, item 5; offer ladder, 1 Dec 2026:
 * the packs are a 20-hour pass, a Week pass and a Month pass, named by the API).
 *
 * Drawn only from the rate card's optional `block_bookings` block, in the
 * page's currency only (owner, 18 Oct 2026: one currency per visitor). No
 * block, or no offers in this currency: nothing at all is rendered, so the
 * page is unchanged while the API flag is off.
 *
 * A server component. Passes are bought signed in, from My Activity.
 */

import Link from "next/link";
import { effectiveHourly, passHours, rateCardOffers, windowLabel } from "@/lib/block-bookings";
import { formatMoney, type Currency } from "@/lib/money";
import { taxWords, type RateCard } from "@/lib/rate-card";

export function BlockPasses({ card, currency }: { card: RateCard | null; currency: Currency }) {
  const offers = rateCardOffers(card?.block_bookings, currency);
  if (!offers.length) return null;
  const terms = card?.block_bookings?.terms ?? [];

  // The heading names the packs the API sends ("A 20-hour pass, a Week pass
  // and a Month pass."), so a renamed pack never leaves stale copy here.
  const labels = [...new Set(offers.flatMap((o) => o.packs.map((p) => p.label)))];
  const article = (l: string) => (/^[aeiou8]/i.test(l) || /^1[18]\b/.test(l) ? "an" : "a");
  const named = labels.map((l) => `${article(l)} ${l}`);
  const title = named.length
    ? `${named.length > 1 ? `${named.slice(0, -1).join(", ")} and ${named[named.length - 1]}` : named[0]}.`
    : "Passes.";
  const check = (
    <span aria-hidden="true" className="mt-[3px] grid h-[18px] w-[18px] flex-none place-items-center rounded-full bg-tint-blue text-blue-ink">
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="h-[11px] w-[11px]">
        <path d="M3 8.5l3.2 3L13 4.5" />
      </svg>
    </span>
  );

  return (
    <section className="cf-band px-5" data-cf-section="passes" aria-labelledby="passes-title">
      <div className="cf-page">
        <h2 id="passes-title" className="cf-section-title">{title.charAt(0).toUpperCase() + title.slice(1)}</h2>
        <p className="mt-1 text-[14px] leading-6 text-ink-2">Hours paid up front at a lower hourly price. Prices {taxWords(currency)}.</p>

        <div className="mt-5 grid gap-4">
          {offers.map((o) => (
            <div key={o.profile_slug} className="min-w-0 rounded-[20px] border border-rule bg-paper-2 p-5 sm:p-6">
              <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="font-heading text-[19px] font-medium text-ink">{o.profile_name}</span>
                <span className="text-[13px] text-ink-3">Normal rate {formatMoney(o.hourly_rate, currency)}/hr</span>
              </p>
              <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {o.packs.map((p) => (
                  <li key={p.key} className="flex min-w-0 flex-col rounded-[16px] border border-rule bg-paper px-4 py-4">
                    <p className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-semibold tracking-[0.04em] text-ink-2 uppercase">{p.label}</span>
                      {p.discount_pct > 0 ? (
                        <span className="shrink-0 rounded-full border border-ink/15 px-2 py-0.5 text-[12px] font-bold text-ink">
                          {p.discount_pct}% off{p.discount_pct === Math.max(...o.packs.map((x) => x.discount_pct)) ? " · biggest saving" : ""}
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-2 flex flex-wrap items-baseline gap-x-2 tabular-nums">
                      {p.list_price > p.price ? (
                        <s className="text-[14px] text-ink-3">{formatMoney(p.list_price, currency)}</s>
                      ) : null}
                      <span className="text-[24px] leading-none font-semibold text-ink">{formatMoney(p.price, currency)}</span>
                    </p>
                    <ul className="mt-3 mb-4 space-y-1.5 text-[14px] leading-5 text-ink-2">
                      <li className="flex gap-2">
                        {check}
                        <span>{passHours(p.hours)} within {windowLabel(p.window_hours)}</span>
                      </li>
                      <li className="flex gap-2 tabular-nums">
                        {check}
                        <span>{effectiveHourly(p, currency)}/hr instead of {formatMoney(o.hourly_rate, currency)}</span>
                      </li>
                    </ul>
                    <Link
                      href={`/my-activity?pass=${encodeURIComponent(`${o.profile_slug}.${p.key}`)}#passes`}
                      data-cf-cta="pricing_pass_buy"
                      aria-label={`Buy ${p.label} for ${o.profile_name}`}
                      className={`mt-auto flex min-h-[46px] w-full items-center justify-center rounded-full text-[15px] font-semibold transition hover:brightness-95 ${
                        p.discount_pct === Math.max(...o.packs.map((x) => x.discount_pct))
                          ? "bg-hl text-hl-ink"
                          : "bg-ink text-paper"
                      }`}
                    >
                      Buy {p.label.toLowerCase()}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {terms.length ? (
          <ul className="mt-4 list-disc gap-x-10 space-y-1 pl-5 text-[14px] leading-6 text-ink-2 lg:columns-2">
            {terms.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        ) : null}
        <p className="mt-1 text-[14px] leading-6 text-ink-2">
          Passes are paid from your wallet&apos;s paid credit. If it is short, you top up the difference first.
        </p>
      </div>
    </section>
  );
}
