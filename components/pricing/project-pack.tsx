/**
 * The Small project pack on /pricing (owner, 5 Dec 2026): for new accounts,
 * in the page's currency only (one currency per visitor). Drawn from the rate
 * card's optional `project_pack` block; absent = nothing rendered. Bought
 * from its Buy button, in place (components/pricing/plan-buy.tsx). Bullets,
 * never sentences (owner, 21 Dec 2026).
 */

import { formatMoney, type Currency } from "@/lib/money";
import { keepLine, packOfferFor, packOnCard } from "@/lib/project-pack";
import { packBullets } from "@/lib/plan-bullets";
import { PlanBulletList } from "@/components/pricing/plan-bullet-list";
import { PlanBuyButton } from "@/components/pricing/plan-buy";
import { publicGpus, taxWords, type RateCard } from "@/lib/rate-card";
import { PackIncluded } from "@/components/pricing/pack-included";

export function ProjectPackOffer({ card, currency }: { card: RateCard | null; currency: Currency }) {
  const o = packOfferFor(card?.project_pack, currency);
  if (!o) return null;
  // Cheapest card first (owner, 8 Dec 2026): its hours set the "worth" shown next to the price.
  const first = packOnCard(o);
  return (
    <section id="project-pack" className="cf-band scroll-mt-20 px-5" data-cf-section="project-pack" aria-labelledby="project-pack-title">
      <div className="cf-page">
        <div className="cf-glass grid gap-6 p-5 sm:p-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-ink-2">For new accounts</p>
            <h2 id="project-pack-title" className="cf-section-title mt-1">
              {o.label}
            </h2>
            <PlanBulletList
              className="mt-3"
              bullets={[
                ...packBullets(o),
                { text: "Disk locked, not deleted, when it ends" },
                { text: `Keep it: ${keepLine(o, currency)}` },
                { text: "Once per account, before your first top-up" },
              ]}
            />
            <PackIncluded
              offer={o}
              currency={currency}
              gpu={publicGpus(card).find((g) => g.slug === first.profile_slug) ?? publicGpus(card).find((g) => g.slug === o.profile_slug) ?? null}
              className="mt-2"
            />
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end">
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-display text-4xl font-bold tabular-nums text-ink">{formatMoney(o.price, currency)}</span>
              {first.list_value && first.list_value > o.price ? (
                <s className="text-[15px] tabular-nums text-ink-3">{formatMoney(first.list_value, currency)}</s>
              ) : null}
            </p>
            <p className="text-[13px] leading-5 text-ink-2">One payment, {taxWords(currency)}.</p>
            <PlanBuyButton
              planKey="project_pack"
              label={`Buy ${o.label}`}
              cta="pricing_project_pack_buy"
              className="cf-press flex min-h-[46px] w-full items-center justify-center rounded-full bg-ink px-6 text-[15px] font-semibold whitespace-nowrap text-paper transition-[filter,transform] duration-150 hover:brightness-95 active:scale-[0.97] md:w-auto"
            >
              Buy now
            </PlanBuyButton>
          </div>
        </div>
      </div>
    </section>
  );
}
