/**
 * Starter offer (owner, 21 Dec 2026; API services/starter_offer.py).
 *
 * One purchase for new accounts: 100 minutes on the RTX 5070 for Rs 99 (GST
 * included) or $1.00, to use within 7 days. No disk: each session starts a
 * fresh Windows. A limited-time offer (the API sends the end date). The API
 * sends every number and the terms; this file only names the shapes and words
 * the headline from them. One currency per visitor: the block for the page's
 * currency only.
 */

import { formatMoney, type Currency } from "@/lib/money";

export type StarterOfferMine = {
  id: number;
  kind: "starter";
  status: "paid" | "active" | "ended" | string;
  currency: string;
  price: number;
  minutes: number;
  minutes_left: number;
  days: number;
  profile_slug: string | null;
  gpu_name: string;
  starts_at: string | null;
  expires_at: string | null;
  ended: boolean;
  activating: boolean;
};

export type StarterOffer = {
  key: "starter_offer" | string;
  label: string;
  price: number;
  currency: string;
  minutes: number;
  days: number;
  gpu_name: string;
  profile_slug: string;
  hourly_rate: number | null;
  list_value: number | null;
  on_sale: boolean;
  ends_at: string;
  /** "31 Jan" */
  ends_label: string;
  /** "Limited-time offer, ends 31 Jan" */
  limited_label: string;
  disk_included: boolean;
  for_new_accounts: boolean;
  first_topup_bonus_percent: number;
  first_topup_bonus_text: string;
  terms: string[];
  eligible?: boolean;
  reason?: string | null;
  message?: string | null;
  mine?: StarterOfferMine | null;
};

/** The rate card's block: one offer per currency. */
export type RateCardStarterOffer = Partial<Record<Currency, StarterOffer | null>>;

export function starterOfferFor(block: RateCardStarterOffer | null | undefined, cur: Currency): StarterOffer | null {
  const o = block?.[cur];
  return o && typeof o.price === "number" && o.price > 0 && o.minutes > 0 ? o : null;
}

/** "100 minutes on RTX 5070 for ₹99" (the owner's words). */
export function starterHeadline(o: Pick<StarterOffer, "minutes" | "gpu_name" | "price">, cur: Currency): string {
  return `${o.minutes} minutes on ${o.gpu_name} for ${formatMoney(o.price, cur)}`;
}

/** "Limited-time offer, ends 31 Jan" (the API's words; built from ends_label for older replies). */
export function starterLimitedLine(o: Pick<StarterOffer, "limited_label" | "ends_label">): string {
  return o.limited_label || `Limited-time offer, ends ${o.ends_label}`;
}

/** What the order line in the checkout says. */
export function starterSummary(o: Pick<StarterOffer, "minutes" | "gpu_name" | "days">): string {
  return `${o.minutes} minutes on the ${o.gpu_name}, to use within ${o.days} days. Each session starts a fresh Windows.`;
}

/** Eligible to buy now, in this currency (the API decides; the page only checks the currency matches). */
export function starterBuyable(o: StarterOffer | null | undefined, cur: Currency): o is StarterOffer {
  return Boolean(o && o.eligible === true && !o.mine && o.price > 0 && o.currency === cur);
}
