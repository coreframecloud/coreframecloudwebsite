"use client";

/**
 * Passes on /pricing and My Activity, one card list for any number of GPUs
 * (owner, 1 Dec 2026: a GPU picker on top, the same pack tiles below for
 * whichever card is picked; one card in the catalogue: no picker at all).
 *
 * Owner, 21 Dec 2026: side-by-side tiles with the SAME short rows so they
 * compare at a glance (hours + price, the days, the price per hour, own disk
 * or not), Studio highlighted as the pick, Steady and Pro plain, no other fine
 * print. On a phone the tiles stack with Studio first. Buy goes straight to
 * the pass's own checkout.
 */

import Link from "next/link";
import { useState } from "react";
import {
  DISK_NO,
  DISK_YES,
  PASS_META,
  PASS_PICK,
  perHourLabel,
  sortPacks,
  windowLabel,
  type BlockOffer,
  type BlockOfferPack,
} from "@/lib/block-bookings";
import { formatMoney, type Currency } from "@/lib/money";
import { chipClass } from "@/lib/ui-states";

const check = (
  <span aria-hidden="true" className="mt-[2px] grid h-[18px] w-[18px] flex-none place-items-center rounded-full bg-tint-blue text-blue-ink">
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="h-[11px] w-[11px]">
      <path d="M3 8.5l3.2 3L13 4.5" />
    </svg>
  </span>
);

const cross = (
  <span aria-hidden="true" className="mt-[2px] grid h-[18px] w-[18px] flex-none place-items-center rounded-full bg-ink/5 text-ink-3">
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="h-[10px] w-[10px]">
      <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
    </svg>
  </span>
);

const dot = (
  <span aria-hidden="true" className="mt-[2px] grid h-[18px] w-[18px] flex-none place-items-center">
    <span className="h-1.5 w-1.5 rounded-full bg-ink-3" />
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
  /** Signed in (My Activity): Buy opens the pass's own checkout instead of linking there. */
  onBuy?: (offer: BlockOffer, pack: BlockOfferPack) => void;
  /** No outer frame: the host card already is one. */
  bare?: boolean;
}) {
  const first = offers.find((o) => o.profile_slug === preferSlug) ?? offers[0];
  const [slug, setSlug] = useState(first?.profile_slug ?? "");
  const o = offers.find((x) => x.profile_slug === slug) ?? first;
  if (!o) return null;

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
        <span className="text-[13px] text-ink-3">Normal rate {formatMoney(o.hourly_rate, currency)}/h</span>
      </div>

      <ul key={o.profile_slug} className="mt-5 grid grid-cols-1 items-stretch gap-3 sm:grid-cols-3 sm:gap-4 sm:pt-3">
        {sortPacks(o.packs).map((p) => {
          const top = p.key === PASS_PICK;
          const meta = PASS_META[p.key];
          const href = `/my-activity?pass=${encodeURIComponent(`${o.profile_slug}.${p.key}`)}#passes`;
          const btn = `mt-auto flex min-h-[46px] w-full items-center justify-center rounded-full text-[15px] font-semibold transition-[filter,transform] duration-150 hover:brightness-95 active:scale-[0.97] ${
            top ? "bg-blue text-white" : "bg-ink text-paper"
          }`;
          return (
            <li
              key={p.key}
              data-cf-pass={p.key}
              className={`flex min-w-0 flex-col overflow-hidden rounded-[18px] border bg-paper transition-[box-shadow,transform] duration-200 motion-reduce:transform-none ${
                top
                  ? "order-first border-blue shadow-[0_22px_44px_-22px_rgb(30_80_200/0.55)] ring-2 ring-blue sm:order-none sm:-translate-y-3"
                  : "border-rule hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-18px_rgb(20_30_70/0.35)]"
              }`}
            >
              {top && meta?.ribbon ? (
                <p className="bg-blue px-4 py-1.5 text-center text-[12.5px] leading-5 font-semibold tracking-[0.02em] text-white">{meta.ribbon}</p>
              ) : null}
              <div className="flex flex-1 flex-col px-4 pt-4 pb-4 sm:px-5">
                <p className="text-[13px] font-semibold tracking-[0.04em] text-ink-2 uppercase">{p.label}</p>
                {meta ? <p className="mt-1 min-h-10 text-[13px] leading-5 font-medium text-blue-ink">{meta.audience}</p> : null}
                <p className="mt-3 flex items-baseline justify-between gap-3 tabular-nums">
                  <span className="text-ink">
                    <b className="font-display text-[40px] leading-none font-bold">{Math.round(p.hours * 10) / 10}</b>
                    <span className="ml-1 text-[15px] font-semibold text-ink-2">hours</span>
                  </span>
                  <span className="text-[22px] leading-none font-semibold text-ink">{formatMoney(p.price, currency)}</span>
                </p>
                <ul className="mt-4 mb-5 space-y-2 border-t border-rule pt-4 text-[14px] leading-5 text-ink-2">
                  <li className="flex gap-2">
                    {dot}
                    <span>Use within {windowLabel(p.window_hours)}</span>
                  </li>
                  <li className="flex gap-2 tabular-nums">
                    {dot}
                    <span className={top ? "font-semibold text-ink" : undefined}>{perHourLabel(p, currency)}</span>
                  </li>
                  <li className="flex gap-2">
                    {p.disk?.included ? check : cross}
                    <span className={p.disk?.included ? "font-medium text-ink" : "text-ink-3"}>{p.disk?.included ? DISK_YES : DISK_NO}</span>
                  </li>
                </ul>
                {onBuy ? (
                  <button
                    type="button"
                    data-cf-cta="my_activity_pass_buy"
                    aria-label={`Buy ${p.label} for ${o.profile_name}`}
                    onClick={() => onBuy(o, p)}
                    className={btn}
                  >
                    Buy {p.label}
                  </button>
                ) : (
                  <Link href={href} data-cf-cta="pricing_pass_buy" aria-label={`Buy ${p.label} for ${o.profile_name}`} className={btn}>
                    Buy {p.label}
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
