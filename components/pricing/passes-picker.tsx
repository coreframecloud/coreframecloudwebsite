"use client";

/**
 * Passes on /pricing and My Activity, one card list for any number of GPUs
 * (owner, 1 Dec 2026: a GPU switch on top, the same pass tiles below for
 * whichever card is picked; one card in the catalogue: no switch at all).
 *
 * Owner, 21 Dec 2026: side-by-side tiles with the SAME short bullets so they
 * compare at a glance (hours on the card, own disk or a fresh machine, the
 * days), the saving as a percentage, and no price per hour anywhere. Pro is
 * the featured tile (filled blue, yellow ribbon, badge and button), as in the
 * band; Studio's ribbon is dark. On a phone the tiles stack with Pro first. The switch is the band's
 * (CardTabs), and on /pricing both show the same card (useSharedCard).
 *
 * Buy: on My Activity `onBuy` opens the pass's own checkout there; on /pricing
 * it starts the purchase in place (plan-buy.tsx).
 */

import { CardTabs } from "@/components/pricing/card-switch";
import { useSlideDir } from "@/lib/use-tab-pill";
import { PlanBulletList, PlanPill } from "@/components/pricing/plan-bullet-list";
import { usePlanBuy, useSharedCard } from "@/components/pricing/plan-buy";
import { PASS_META, PASS_PICK, sortPacks, type BlockOffer, type BlockOfferPack } from "@/lib/block-bookings";
import { cardLabel, passBullets, passExtraTag, saveTag } from "@/lib/plan-bullets";
import { formatMoney, type Currency } from "@/lib/money";

export function PassesPicker({
  offers,
  currency,
  preferSlug,
  onBuy,
  bare = false,
  where = "pricing_passes",
}: {
  offers: BlockOffer[];
  currency: Currency;
  preferSlug?: string;
  /** Signed in (My Activity): Buy opens the pass's own checkout instead. */
  onBuy?: (offer: BlockOffer, pack: BlockOfferPack) => void;
  /** No outer frame: the host card already is one. */
  bare?: boolean;
  where?: string;
}) {
  const [shared, setShared] = useSharedCard(Math.max(0, offers.findIndex((o) => o.profile_slug === preferSlug)));
  const buy = usePlanBuy();
  const index = Math.min(shared, Math.max(0, offers.length - 1));
  // The next card's passes come in from the right, the previous card's from the left.
  const dir = useSlideDir(index);
  const o = offers[index];
  if (!o) return null;
  const labels = offers.map((x) => cardLabel(x.profile_name));
  const gpu = labels[index];

  return (
    <div className={bare ? "min-w-0" : "min-w-0 rounded-[20px] border border-rule bg-paper-2 p-4 sm:p-6"}>
      {offers.length > 1 ? (
        <CardTabs labels={labels} where={where} index={index} onChange={setShared} tone="light" />
      ) : (
        <span className="font-heading text-[19px] font-medium text-ink">{gpu}</span>
      )}

      <div key={o.profile_slug} role="tabpanel" data-cf-slide={dir ?? undefined}>
      <ul className="mt-5 grid grid-cols-1 items-stretch gap-3 sm:grid-cols-3 sm:gap-4 sm:pt-3">
        {sortPacks(o.packs).map((p, _n, packs) => {
          const top = p.key === PASS_PICK;
          const meta = PASS_META[p.key];
          const save = saveTag(p.discount_pct);
          const badge = passExtraTag(p, packs);
          const btn = `cf-press mt-auto flex min-h-[46px] w-full items-center justify-center rounded-full text-[15px] font-semibold whitespace-nowrap transition-[filter,transform] duration-150 hover:brightness-95 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-[3px] ${
            top ? "bg-hl text-hl-ink focus-visible:outline-ink" : "bg-ink text-paper focus-visible:outline-blue"
          }`;
          return (
            <li
              key={p.key}
              data-cf-pass={p.key}
              className={`flex min-w-0 flex-col overflow-hidden rounded-[18px] transition-[box-shadow,transform] duration-200 motion-reduce:transform-none ${
                top
                  ? "order-first bg-blue text-white shadow-[0_22px_44px_-18px_rgb(47_107_224/0.7)] sm:order-none sm:-translate-y-3 sm:scale-[1.03]"
                  : "border border-rule bg-paper hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-18px_rgb(20_30_70/0.35)]"
              }`}
            >
              {meta?.ribbon ? (
                <p
                  className={`px-4 py-1.5 text-center text-[12.5px] leading-5 font-semibold tracking-[0.02em] ${
                    top ? "bg-hl text-hl-ink" : meta.ribbonTone === "ink" ? "bg-ink text-white" : "bg-blue text-white"
                  }`}
                >
                  {meta.ribbon}
                </p>
              ) : (
                // The same height as a ribbon, so every tile's name lines up side by side.
                <p aria-hidden className="hidden h-8 sm:block" />
              )}
              <div className="flex flex-1 flex-col px-4 pt-4 pb-4 sm:px-5">
                <p className={`text-[13px] font-semibold tracking-[0.04em] uppercase ${top ? "text-white" : "text-ink-2"}`}>{p.label}</p>
                {save || badge ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {save ? <PlanPill tone={top ? "hl" : "save"}>{save}</PlanPill> : null}
                    {badge ? <PlanPill tone={top ? "onBlue" : "neutral"}>{badge}</PlanPill> : null}
                  </div>
                ) : (
                  <div className="mt-2 hidden h-6 sm:block" aria-hidden />
                )}
                {meta ? <p className={`mt-2 text-[13px] sm:min-h-10 leading-5 font-medium ${top ? "text-white" : "text-blue-ink"}`}>{meta.audience}</p> : null}
                <p className={`mt-4 font-display text-[32px] leading-none font-bold tabular-nums ${top ? "text-white" : "text-ink"}`}>
                  {formatMoney(p.price, currency)}
                </p>
                <PlanBulletList bullets={passBullets(p, gpu)} onBlue={top} className={`mt-4 mb-5 border-t pt-4 ${top ? "border-white/25" : "border-rule"}`} />
                <button
                  type="button"
                  data-cf-cta={onBuy ? "my_activity_pass_buy" : "pricing_pass_buy"}
                  aria-label={`Buy ${p.label} on ${gpu}`}
                  onClick={() => (onBuy ? onBuy(o, p) : buy(p.key, o.profile_slug))}
                  className={btn}
                >
                  Buy {p.label}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      </div>
    </div>
  );
}
