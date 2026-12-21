/**
 * "Hello 2027" New Year bonus (owner approved 21 Dec 2026).
 *
 * The API sends `new_year_offer` on /payments/config and /me/wallet only to an
 * account that may use it, only inside the window (22 Dec 2026 to 10 Jan 2027
 * IST), so this file never decides eligibility: it shows what it is given, in
 * the offer's own currency. Wording: "13% extra", never "off" or "free".
 */

import { formatMoney, parseCurrency, type Currency } from "@/lib/money";

export type NewYearTier = { name: string; min: number; percent: number };

export type NewYearOffer = {
  name: string;
  currency: string;
  tiers: NewYearTier[];
  cap: number;
  starts_at?: string;
  ends_at: string;
  ends_label?: string | null;
  validity_days?: number | null;
  uses_left?: number | null;
};

/** The offer, if it is there and in the account's currency (one currency per customer). */
export function newYearFor(offer: NewYearOffer | null | undefined, currency: Currency): NewYearOffer | null {
  if (!offer || !Array.isArray(offer.tiers) || offer.tiers.length === 0) return null;
  if (parseCurrency(offer.currency) !== currency) return null;
  return offer;
}

/** The New Year bonus a top-up of `amount` earns (the server's topup_bonus.new_year_bonus_for). */
export function newYearBonusFor(amount: number, offer: NewYearOffer | null): number {
  if (!offer) return 0;
  let pct = 0;
  for (const t of [...offer.tiers].sort((a, b) => a.min - b.min)) if (amount >= t.min) pct = t.percent;
  if (pct <= 0) return 0;
  const raw = Math.round(amount * pct) / 100;
  return offer.cap > 0 ? Math.min(raw, offer.cap) : raw;
}

/** "10 Jan", in India time (where the window is defined). */
export function newYearEnds(offer: NewYearOffer): string {
  if (offer.ends_label) return offer.ends_label;
  const d = new Date(offer.ends_at);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }).format(d);
}

/** "The Toast: 13% extra from ₹2,000". */
export function newYearTierLine(t: NewYearTier, currency: Currency): string {
  return `${t.name}: ${t.percent}% extra from ${formatMoney(t.min, currency)}`;
}
