/**
 * Starter offer, shown to customers as "The Warm-up" (owner, 21 Dec 2026; API
 * services/starter_offer.py). Keys stay "starter_offer".
 *
 * One purchase for new accounts: 100 minutes on the RTX 5070 for Rs 99 (GST
 * included) or $1.00, to use within 7 days. Since 27 Dec 2026 (owner) it comes
 * with its own My disk (350 GB, disk_gb), kept by buying The Side Project or by
 * "Keep my disk" after a top-up, else deleted on day 7 (no grace). 10 GB of file
 * space (N:), deleted 30 days after it ends unless the customer tops up. Permanent since 23 Dec 2026: once per new
 * account, no end date (the API sends ends_at null and ends_label ""). The API
 * sends every number and the terms; this file only names the shapes and words
 * the headline from them. One currency per visitor: the block for the page's
 * currency only.
 */

import { formatMoney, type Currency } from "@/lib/money";

/** The customer-facing name (owner, 21 Dec 2026). */
export const WARM_UP_NAME = "The Warm-up";

/** The page that explains the Warm-up in full (owner, 27 Dec 2026). */
export const WARM_UP_PAGE_PATH = "/warm-up";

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
  /** The Warm-up's own disk (27 Dec 2026); 0 / absent on an older API. */
  disk_gb?: number;
  disk_status?: string | null;
  disk_kept?: boolean;
  disk_removed?: boolean;
  /** When the disk is deleted unless kept (ISO, UTC). */
  disk_removes_at?: string | null;
  keep_price?: number;
  monthly_price?: number;
  can_keep?: boolean;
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
  /** The disk size when disk_included (27 Dec 2026). */
  disk_gb?: number;
  /** Days the N: files stay after the end (27 Dec 2026). */
  files_keep_days?: number;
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

/** "100 minutes on RTX 5070 for ₹99" (the owner's words); since the disk went live (owner, 27 Dec 2026)
 *  "100 minutes on RTX 5070 + your own 350 GB disk for ₹99", so the disk is in every place the offer is named. */
export function starterHeadline(
  o: Pick<StarterOffer, "minutes" | "gpu_name" | "price"> & Partial<Pick<StarterOffer, "disk_included" | "disk_gb">>,
  cur: Currency,
): string {
  const disk = o.disk_included && o.disk_gb ? ` + your own ${o.disk_gb} GB disk` : "";
  return `${o.minutes} minutes on ${o.gpu_name}${disk} for ${formatMoney(o.price, cur)}`;
}

/**
 * The short Warm-up wording (owner, 27 Dec 2026, option 1; reworded in the copy
 * review, owner 28 Dec 2026, so the button says what is tried and the small
 * line says what is kept). Button: "Try your own file: ₹99". Small line: "100
 * minutes on an RTX 5070. Upgrade within 7 days and your 350 GB disk, with
 * everything you installed, stays yours." The setup line only when the offer
 * really includes a disk. Every figure from the live rate card; the long
 * descriptive headline (starterHeadline) stays for checkout, My Activity and
 * llms.txt, where the detail matters.
 */
export function warmUpCta(o: Pick<StarterOffer, "price">, cur: Currency): string {
  return `Try your own file: ${formatMoney(o.price, cur)}`;
}

/** "an RTX 5070", "a GTX ..." by how the first letter is said. */
export function withArticle(name: string): string {
  // A non-breaking space keeps "RTX 5070" on one line wherever it wraps.
  return `${/^[aefhilmnorsx8]/i.test(name.trim()) ? "an" : "a"} ${name.trim().replace(/ (?=\d)/g, "\u00a0")}`;
}

/** "Upgrade within 7 days and your 350 GB disk, with everything you installed, stays yours.", or "" without a disk. */
export function setupLine(o: Partial<Pick<StarterOffer, "disk_included" | "disk_gb" | "days">>): string {
  if (!o.disk_included || !o.disk_gb) return "";
  const within = o.days ? ` within ${o.days} days` : "";
  return `Upgrade${within} and your ${o.disk_gb} GB disk, with everything you installed, stays yours.`;
}

export function warmUpSubline(
  o: Pick<StarterOffer, "minutes" | "gpu_name"> & Partial<Pick<StarterOffer, "disk_included" | "disk_gb" | "days">>,
): string {
  const setup = setupLine(o);
  return `${o.minutes} minutes on ${withArticle(o.gpu_name)}.${setup ? ` ${setup}` : ""}`;
}

/** One sentence for the offer bar and inline links: "Try your own file: 100 minutes on an RTX 5070 for ₹99. Upgrade within ..." */
export function warmUpOneLine(
  o: Pick<StarterOffer, "minutes" | "gpu_name" | "price"> & Partial<Pick<StarterOffer, "disk_included" | "disk_gb" | "days">>,
  cur: Currency,
): string {
  const setup = setupLine(o);
  return `Try your own file: ${o.minutes} minutes on ${withArticle(o.gpu_name)} for ${formatMoney(o.price, cur)}.${setup ? ` ${setup}` : ""}`;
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
export function starterSummary(
  o: Pick<StarterOffer, "minutes" | "gpu_name" | "days" | "storage_gb" | "disk_included" | "disk_gb">,
): string {
  if (o.disk_included && o.disk_gb) {
    return `${o.minutes} minutes on the ${o.gpu_name} and your own ${o.disk_gb} GB disk, for ${o.days} days. Upgrade within ${o.days} days to keep the disk; otherwise it is deleted on day ${o.days}.`;
  }
  const files = o.storage_gb ? ` ${o.storage_gb} GB of file space while it lasts.` : "";
  return `${o.minutes} minutes on the ${o.gpu_name}, to use within ${o.days} days. Each session starts a fresh Windows.${files}`;
}

/** "The Warm-up: 100 minutes on RTX 5070 for ₹99". */
export function warmUpTitle(
  o: Pick<StarterOffer, "minutes" | "gpu_name" | "price"> & Partial<Pick<StarterOffer, "disk_included" | "disk_gb">>,
  cur: Currency,
): string {
  return `${WARM_UP_NAME}: ${starterHeadline(o, cur)}`;
}

/** The file-space line, or null on an older API. */
export function warmUpFilesLine(o: Pick<StarterOffer, "storage_gb" | "files_keep_days">): string | null {
  if (!o.storage_gb) return null;
  if (o.files_keep_days) {
    return `${o.storage_gb} GB on your N: drive (file space). If you don't top up, its files are deleted ${o.files_keep_days} days after the Warm-up ends.`;
  }
  return `${o.storage_gb} GB on your N: drive (file space) while it lasts. Its files are deleted when it ends, unless you top up before then.`;
}

/** "Your own 350 GB disk: apps and files stay between sessions", or null without a disk. */
export function warmUpDiskLine(o: Pick<StarterOffer, "disk_included" | "disk_gb" | "days">): string | null {
  return o.disk_included && o.disk_gb
    ? `Your own ${o.disk_gb} GB disk: apps you install and files you save stay between sessions. Upgrade within ${o.days} days to keep it.`
    : null;
}

/** Eligible to buy now, in this currency (the API decides; the page only checks the currency matches). */
export function starterBuyable(o: StarterOffer | null | undefined, cur: Currency): o is StarterOffer {
  return Boolean(o && o.eligible === true && !o.mine && o.price > 0 && o.currency === cur);
}
