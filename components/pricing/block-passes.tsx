/**
 * Passes on /pricing (gpu-product-1110, item 5; offer ladder, 1 Dec 2026:
 * the packs are a short pass, a Week pass and a Month pass, named by the API;
 * owner 8 Dec 2026: the same prices on the RTX 5070 with more hours, cheapest card first).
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
import { formatMoney } from "@/lib/money";
import { shortGpuName, taxWords, type RateCard } from "@/lib/rate-card";

export function BlockPasses({ card, currency }: { card: RateCard | null; currency: Currency }) {
  const offers = rateCardOffers(card?.block_bookings, currency);
  if (!offers.length) return null;
  const terms = card?.block_bookings?.terms ?? [];

  // The heading leads with the lowest price and what it buys on each card
  // (owner, 8 Dec 2026): "Passes from ₹5,499: 35 h on RTX 5070 or 20 h on RTX 5080."
  // Every number is the API's; a renamed or repriced pack never leaves stale copy.
  const cheapest = (o: (typeof offers)[number]) =>
    o.packs.reduce((a, b) => (b.price < a.price ? b : a), o.packs[0]);
  const low = Math.min(...offers.map((o) => cheapest(o).price));
  const atLow = offers
    .map((o) => ({ gpu: shortGpuName(o.profile_name), p: cheapest(o) }))
    .filter((x) => x.p.price === low)
    .map((x) => `${x.p.hours} h on ${x.gpu}`);
  const title = `Passes from ${formatMoney(low, currency)}${atLow.length ? `: ${atLow.join(" or ")}` : ""}.`;

  return (
    <section id="passes" className="cf-band scroll-mt-20 px-5" data-cf-section="passes" aria-labelledby="passes-title">
      <div className="cf-page">
        <h2 id="passes-title" className="cf-section-title">{title}</h2>
        <p className="mt-1 text-[14px] leading-6 text-ink-2">Hours paid up front at a lower hourly price. Prices {taxWords(currency)}.</p>

        <div className="mt-5">
          <PassesPicker offers={offers} currency={currency} />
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
