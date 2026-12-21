/**
 * Passes on /pricing (gpu-product-1110, item 5; offer ladder, 1 Dec 2026:
 * owner 21 Dec 2026: Steady, Pro and Studio, 20 h within 15 days and 50 / 100 h within 30 days,
 * Pro and Studio with their own disk, the same hours on every card, named and priced by the API;
 * cheapest card first).
 *
 * Drawn only from the rate card's optional `block_bookings` block, in the
 * page's currency only (owner, 18 Oct 2026: one currency per visitor). No
 * block, or no offers in this currency: nothing at all is rendered, so the
 * page is unchanged while the API flag is off.
 *
 * A server component. Each pass is bought with its own checkout, started in
 * place from its tile (owner, 21 Dec 2026; components/pricing/plan-buy.tsx). No terms list under the tiles: one
 * line per pass, no fine print (the FAQ and the support bot carry the rules).
 */

import { rateCardOffers } from "@/lib/block-bookings";
import { PassesPicker } from "@/components/pricing/passes-picker";
import type { Currency } from "@/lib/money";
import { taxWords, type RateCard } from "@/lib/rate-card";

export function BlockPasses({ card, currency }: { card: RateCard | null; currency: Currency }) {
  const offers = rateCardOffers(card?.block_bookings, currency);
  if (!offers.length) return null;

  // Owner, 21 Dec 2026: a short heading that names the benefit and holds for any card
  // (the old "Passes from ₹2,799: 20 h on RTX 5070." did not follow the switch).
  const tax = taxWords(currency);
  return (
    <section id="passes" className="cf-band scroll-mt-20 px-5" data-cf-section="passes" aria-labelledby="passes-title">
      <div className="cf-page">
        <h2 id="passes-title" className="cf-section-title">GPU passes</h2>
        <p className="mt-1 text-[14px] leading-6 text-ink-2">
          Pay once. Use your hours within the window. {tax.charAt(0).toUpperCase() + tax.slice(1)}.
        </p>

        <div className="mt-5">
          <PassesPicker offers={offers} currency={currency} />
        </div>
      </div>
    </section>
  );
}
