/**
 * Starter offer, shown to customers as "The Warm-up" (owner, 21 Dec 2026; API
 * services/starter_offer.py). Keys stay "starter_offer".
 *
 * One purchase for new accounts: 100 minutes on the RTX 5070 for Rs 99 (GST
 * included) or $1.00, to use within 7 days. No disk: each session starts a
 * fresh Windows. 10 GB of file space (N:) while it lasts, deleted when it ends
 * unless the customer tops up first. Permanent since 23 Dec 2026: once per new
 * account, no end date (the API sends ends_at null and ends_label ""). The API
 * sends every number and the terms; this file only names the shapes and words
 * the headline from them. One currency per visitor: the block for the page's
 * currency only.
 */

import { formatMoney, type Currency } from "@/lib/money";

/** The customer-facing name (owner, 21 Dec 2026). */
export const WARM_UP_NAME = "The Warm-up";

/** Where the Warm-up is bought: My Activity opens its checkout. */
export const WARM_UP_BUY_PATH = "/my-activity?starter=1#starter-offer";

/** For a visitor who is not signed in: sign up, then land on the Warm-up checkout. */
export const WARM_UP_SIGNUP_HREF = `/signup?next=${encodeURIComponent(WARM_UP_BUY_PATH)}`;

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
  storage_gb?: number;
  files_wiped?: boolean;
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
  /** null since the offer became permanent (23 Dec 2026). */
  ends_at: string | null;
  /** "" since the offer became permanent. */
  ends_label: string;
  /** "For new accounts, once" */
  limited_label: string;
  disk_included: boolean;
  /** The file space (N:) while it lasts, GB; absent on an older API. */
  storage_gb?: number;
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
  return o && typeof o.price === "number" && o.price > 0 && o.minutes > 0 ? { ...o, label: WARM_UP_NAME } : null;
}

/** "100 minutes on RTX 5070 for ₹99" (the owner's words). */
export function starterHeadline(o: Pick<StarterOffer, "minutes" | "gpu_name" | "price">, cur: Currency): string {
  return `${o.minutes} minutes on ${o.gpu_name} for ${formatMoney(o.price, cur)}`;
}

/** Who the Warm-up is for, when the API sends no words of its own. */
export const WARM_UP_ONCE_LINE = "For new accounts, once";

/**
 * "For new accounts, once" (the API's words). The Warm-up has no end date
 * (owner, 23 Dec 2026), so this never words one: an empty label falls back
 * to the standing line.
 */
export function starterLimitedLine(o: Pick<StarterOffer, "limited_label">): string {
  return o.limited_label?.trim() || WARM_UP_ONCE_LINE;
}

/** What the order line in the checkout says. */
export function starterSummary(o: Pick<StarterOffer, "minutes" | "gpu_name" | "days" | "storage_gb">): string {
  const files = o.storage_gb ? ` ${o.storage_gb} GB of file space while it lasts.` : "";
  return `${o.minutes} minutes on the ${o.gpu_name}, to use within ${o.days} days. Each session starts a fresh Windows.${files}`;
}

/** "The Warm-up: 100 minutes on RTX 5070 for ₹99". */
export function warmUpTitle(o: Pick<StarterOffer, "minutes" | "gpu_name" | "price">, cur: Currency): string {
  return `${WARM_UP_NAME}: ${starterHeadline(o, cur)}`;
}

/** The file-space line, or null on an older API. */
export function warmUpFilesLine(o: Pick<StarterOffer, "storage_gb">): string | null {
  return o.storage_gb ? `${o.storage_gb} GB of file space (your N: drive) while it lasts. Its files are deleted when it ends, unless you top up before then.` : null;
}

/** Eligible to buy now, in this currency (the API decides; the page only checks the currency matches). */
export function starterBuyable(o: StarterOffer | null | undefined, cur: Currency): o is StarterOffer {
  return Boolean(o && o.eligible === true && !o.mine && o.price > 0 && o.currency === cur);
}
