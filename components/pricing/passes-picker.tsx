"use client";

/**
 * Passes on /pricing, one card list for any number of GPUs (owner, 1 Dec 2026:
 * "if we add a 5060 Ti and 5070 Ti, will you add two more sections? Think of a
 * better way to scale"). A GPU picker on top, the same three pack tiles below
 * for whichever card is picked. One card in the catalogue: no picker at all.
 */

import Link from "next/link";
import { useState } from "react";
import {
  PASS_META,
  effectiveHourly,
  passDiskLine,
  passHours,
  sortPacks,
  windowLabel,
  type BlockOffer,
  type BlockOfferPack,
} from "@/lib/block-bookings";
import { formatMoney, type Currency } from "@/lib/money";
import { chipClass } from "@/lib/ui-states";

const check = (
  <span aria-hidden="true" className="mt-[3px] grid h-[18px] w-[18px] flex-none place-items-center rounded-full bg-tint-blue text-blue-ink">
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="h-[11px] w-[11px]">
      <path d="M3 8.5l3.2 3L13 4.5" />
    </svg>
  </span>
);

export function PassesPicker({
  offers,
  currency,
  preferSlug,
  onBuy,
  bare = false,
}: {
  offers: BlockOffer[];
  currency: Currency;
  preferSlug?: string;
  /** Signed in (My Activity): Buy opens the page's own confirm step instead of linking there. */
  onBuy?: (offer: BlockOffer, pack: BlockOfferPack) => void;
  /** No outer frame: the host card already is one. */
  bare?: boolean;
}) {
  const first = offers.find((o) => o.profile_slug === preferSlug) ?? offers[0];
  const [slug, setSlug] = useState(first?.profile_slug ?? "");
  const o = offers.find((x) => x.profile_slug === slug) ?? first;
  if (!o) return null;
  const best = Math.max(...o.packs.map((x) => x.discount_pct));

  return (
    <div className={bare ? "min-w-0" : "min-w-0 rounded-[20px] border border-rule bg-paper-2 p-5 sm:p-6"}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {offers.length > 1 ? (
          <div role="radiogroup" aria-label="GPU for the pass" className="flex flex-wrap gap-2">
            {offers.map((x) => {
              const on = x.profile_slug === o.profile_slug;
              return (
                <button
                  key={x.profile_slug}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setSlug(x.profile_slug)}
                  className={`${chipClass(on)} min-h-10 rounded-full px-4 text-[14px] font-semibold`}
                >
                  {x.profile_name}
                </button>
              );
            })}
          </div>
        ) : (
          <span className="font-heading text-[19px] font-medium text-ink">{o.profile_name}</span>
        )}
        <span className="text-[13px] text-ink-3">Normal rate {formatMoney(o.hourly_rate, currency)}/hr</span>
      </div>

      <ul key={o.profile_slug} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {sortPacks(o.packs).map((p) => {
          const top = p.discount_pct === best && best > 0;
          return (
            <li
              key={p.key}
              className={`flex min-w-0 flex-col rounded-[16px] border bg-paper px-4 py-4 transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-18px_rgb(20_30_70/0.35)] motion-reduce:hover:translate-y-0 ${
                top ? "border-hl-ink/40 ring-2 ring-hl" : "border-rule"
              }`}
            >
              <p className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold tracking-[0.04em] text-ink-2 uppercase">{p.label}</span>
                {p.discount_pct > 0 ? (
                  <span className="shrink-0 rounded-full border border-ink/15 px-2 py-0.5 text-[12px] font-bold text-ink">
                    {p.discount_pct}% off{top ? " · biggest saving" : ""}
                  </span>
                ) : null}
              </p>
              {PASS_META[p.key] ? <p className="mt-1 text-[13px] leading-5 font-medium text-blue-ink">{PASS_META[p.key].audience}</p> : null}
              <p className="mt-2 flex flex-wrap items-baseline gap-x-2 tabular-nums">
                {p.list_price > p.price ? <s className="text-[14px] text-ink-3">{formatMoney(p.list_price, currency)}</s> : null}
                <span className="text-[24px] leading-none font-semibold text-ink">{formatMoney(p.price, currency)}</span>
              </p>
              <ul className="mt-3 mb-4 space-y-1.5 text-[14px] leading-5 text-ink-2">
                <li className="flex gap-2">
                  {check}
                  <span>
                    {passHours(p.hours)} within {windowLabel(p.window_hours)}
                  </span>
                </li>
                <li className="flex gap-2 tabular-nums">
                  {check}
                  <span>
                    {effectiveHourly(p, currency)}/hr instead of {formatMoney(o.hourly_rate, currency)}
                  </span>
                </li>
                {(() => {
                  // My disk with the pass (owner, 1 Dec 2026). A customer who has one on
                  // this card: a pass that includes My disk (Studio) extends it free; no "add" anywhere else.
                  const line = o.my_disk
                    ? p.disk?.included
                      ? `Your My disk included for ${p.disk.included_days ?? 30} more days`
                      : null
                    : passDiskLine(p.disk, currency);
                  return line ? (
                    <li className="flex gap-2 tabular-nums">
                      {check}
                      <span className={p.disk?.included ? "font-semibold text-ink" : undefined}>{line}</span>
                    </li>
                  ) : null;
                })()}
              </ul>
              {onBuy ? (
                <button
                  type="button"
                  data-cf-cta="my_activity_pass_buy"
                  aria-label={`Buy ${p.label} for ${o.profile_name}`}
                  onClick={() => onBuy(o, p)}
                  className={`mt-auto flex min-h-[46px] w-full items-center justify-center rounded-full text-[15px] font-semibold transition-[filter,transform] duration-150 hover:brightness-95 active:scale-[0.97] ${
                  top ? "bg-hl text-hl-ink" : "bg-ink text-paper"
                }`}
                >
                  Buy {p.label}
                </button>
              ) : (
                <Link
                  href={`/my-activity?pass=${encodeURIComponent(`${o.profile_slug}.${p.key}`)}#passes`}
                  data-cf-cta="pricing_pass_buy"
                  aria-label={`Buy ${p.label} for ${o.profile_name}`}
                  className={`mt-auto flex min-h-[46px] w-full items-center justify-center rounded-full text-[15px] font-semibold transition-[filter,transform] duration-150 hover:brightness-95 active:scale-[0.97] ${
                    top ? "bg-hl text-hl-ink" : "bg-ink text-paper"
                  }`}
                >
                  Buy {p.label}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
