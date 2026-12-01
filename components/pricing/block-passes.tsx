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

import { rateCardOffers } from "@/lib/block-bookings";
import { PassesPicker } from "@/components/pricing/passes-picker";
import type { Currency } from "@/lib/money";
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

  return (
    <section className="cf-band px-5" data-cf-section="passes" aria-labelledby="passes-title">
      <div className="cf-page">
        <h2 id="passes-title" className="cf-section-title">{title.charAt(0).toUpperCase() + title.slice(1)}</h2>
        <p className="mt-1 text-[14px] leading-6 text-ink-2">Hours paid up front at a lower hourly price. Prices {taxWords(currency)}.</p>

        <div className="mt-5">
          <PassesPicker offers={offers} currency={currency} preferSlug="rtx-5080" />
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
