/**
 * GPU passes (gpu-product-1110, item 5; owner, 11 Nov 2026). Since 21 Dec 2026
 * the passes on sale are Steady, Pro and Studio (keys steady / pro / studio:
 * 20 h within 15 days, 50 h and 100 h within 30 days; Pro includes your own
 * disk of 200 GB and Studio 350 GB with Adobe, sizes from the API's pack.disk),
 * each paid with its own checkout (purpose "gpu_pass"), never from the
 * wallet. Passes bought earlier (day / week / month) still show in My Activity
 * from their own label until they end.
 *
 * Shapes from the API contract: the public rate card's optional
 * `block_bookings` (offers keyed by currency) and the signed-in
 * GET /customer/gpu-extras `block_bookings` (offers in the account's currency).
 * The API sends every number; nothing here is a typed price.
 */

import { diskHasAdobe } from "@/lib/disk-adobe";
import { formatMoney, type Currency } from "@/lib/money";

export type BlockPack = {
  key: string;
  label: string;
  hours: number;
  window_hours: number;
  discount_pct: number;
};

export type BlockOfferPack = BlockPack & {
  price: number;
  /** Hours at the hourly rate plus an included disk at its list price (owner,
   *  21 Dec 2026); discount_pct and saving are measured against it. */
  list_price: number;
  saving: number;
  /** Hours alone at the hourly rate, and the included disk's share (0 = none). */
  hours_list_price?: number;
  disk_list_price?: number;
  /** My disk with this pass (owner rule, 1 Dec 2026), only on cards that sell My
   *  disk; absent otherwise. Pro and Studio (owner, 21 Dec 2026): included free
   *  for the window, at the pack's own size (size_gb, adobe); Steady: optional
   *  at the normal price. POST /gpu-bookings takes `with_disk: {size_gb}` to add it. */
  disk?: PassDisk | null;
};

export type PassDiskOption = { size_gb: number; price: number; first_month_price?: number | null; adobe?: boolean | null; size_note?: string | null };

/** pack.disk (control plane 4cc69836). `note` carries "Rs"; never shown: lines are built from the numbers. */
export type PassDisk = {
  included?: boolean | null;
  terms?: "included" | "first_month_off" | "normal" | string | null;
  size_gb?: number | null;
  /** 6 Dec 2026: 350 GB = Adobe Premiere Pro and After Effects installed. */
  adobe?: boolean | null;
  price?: number | null;
  first_month_price?: number | null;
  first_month_percent?: number | null;
  included_days?: number | null;
  currency?: string | null;
  options?: PassDiskOption[] | null;
  note?: string | null;
};

/** The customer's disk on that card (gpu-extras offers[].my_disk), or null. */
export type OfferMyDisk = { id: number; size_gb: number; status: string; paid_through?: string | null; included_until?: string | null };

/** The sizes this pack offers, default first; [] when the disk is unusable. */
export function passDiskOptions(d: PassDisk | null | undefined): PassDiskOption[] {
  if (!d) return [];
  const list = (d.options ?? []).filter((o) => o && o.size_gb > 0 && typeof o.price === "number");
  if (list.length) return list;
  return d.size_gb && typeof d.price === "number" ? [{ size_gb: d.size_gb, price: d.price, first_month_price: d.first_month_price }] : [];
}

/** What adding this size costs now: 0 when included, else its first-month price
 *  (the same as the monthly price on "normal" terms). */
export function passDiskCost(d: PassDisk | null | undefined, o: PassDiskOption | null | undefined): number | null {
  if (!d || !o) return null;
  if (d.included) return 0;
  const v = o.first_month_price ?? o.price;
  return typeof v === "number" && v >= 0 ? v : null;
}

/** True when the first month is really cheaper than the monthly price. */
export const passDiskDiscounted = (o: PassDiskOption | null | undefined) =>
  o != null && o.first_month_price != null && o.first_month_price < o.price;

/** The pack tile's one line for My disk, e.g. "My disk 350 GB with Adobe included for 30 days". */
export function passDiskLine(d: PassDisk | null | undefined, cur: Currency): string | null {
  const o = passDiskOptions(d)[0];
  const cost = passDiskCost(d, o);
  if (cost == null || !d || !o) return null;
  if (d.included) return `My disk ${o.size_gb} GB${diskHasAdobe(o.size_gb, o.adobe ?? d.adobe) ? " with Adobe" : ""} included${d.included_days ? ` for ${d.included_days} days` : ""}`;
  if (passDiskDiscounted(o)) return `+ My disk ${formatMoney(cost, cur)} first month`;
  return `+ My disk ${formatMoney(o.price, cur)}/month`;
}

/** The longer sentence for the confirm step, from the numbers. */
export function passDiskTerms(d: PassDisk, o: PassDiskOption, cur: Currency): string {
  if (d.included) {
    return `Included${d.included_days ? ` for ${d.included_days} days` : ""}. After that it renews at ${formatMoney(o.price, cur)}/month from your wallet balance. To stop, remove it from My disk before then.`;
  }
  if (passDiskDiscounted(o)) return `${formatMoney(o.first_month_price!, cur)} first month, then ${formatMoney(o.price, cur)}/month from your wallet.`;
  return `${formatMoney(o.price, cur)}/month from your wallet; remove it any time.`;
}

export type BlockOffer = {
  profile_slug: string;
  profile_name: string;
  hourly_rate: number;
  packs: BlockOfferPack[];
  /** Signed in (gpu-extras): the customer's My disk on this card, else null. */
  my_disk?: OfferMyDisk | null;
};

export type Booking = {
  id: number;
  profile_slug: string;
  profile_name: string;
  pack: string;
  label: string;
  hours: number;
  hours_used: number;
  hours_left: number;
  price_paid: number;
  currency: string;
  starts_at: string;
  expires_at: string;
  status: "active" | "used_up" | "expired" | "refunded" | string;
};

/** The rate card's block (only while BLOCK_BOOKINGS_ENABLED on the API). */
export type RateCardBlockBookings = {
  terms: string[];
  packs: BlockPack[];
  offers: Partial<Record<Currency, BlockOffer[]>>;
};

/** The order the passes are shown in; a key not listed goes last. */
export const PASS_ORDER = ["steady", "pro", "studio"];

/** Who each pass is for, and the one ribbon it may carry (owner, 21 Dec 2026,
 *  later the same day: Pro is the pick, "Recommended" in yellow, never a
 *  popularity claim since no pass has sold yet; Studio names who it is for in a
 *  dark ribbon; Steady plain). Keyed by the API's pack key; a key not listed
 *  simply shows neither. ribbonTone "ink" = the dark ribbon; the featured pass
 *  (PASS_PICK) always gets the yellow one. */
export type PassMeta = { audience: string; ribbon?: string; ribbonTone?: "ink" };
export const PASS_META: Record<string, PassMeta> = {
  steady: { audience: "For regular freelancers" },
  pro: { audience: "For working professionals", ribbon: "Recommended" },
  studio: { audience: "Every hour on a progress bar is an hour you can't bill", ribbon: "For heavy, everyday users", ribbonTone: "ink" },
};

/** The own-disk row, the same words on every plan tile (owner, 21 Dec 2026:
 *  brief bullets, never sentences). DISK_NO is drawn in red with a red cross.
 *  An included disk names its size (and Adobe) from the API: diskYesText(). */
export const DISK_YES = "Your own disk";
export const DISK_NO = "Fresh machine every session";

/** "Your own disk (200 GB)", "Your own disk (350 GB) with Adobe Premiere Pro +
 *  After Effects": size and Adobe from the pack's disk (never typed). */
export function diskYesText(d: PassDisk | null | undefined): string {
  const size = d?.size_gb ?? passDiskOptions(d)[0]?.size_gb ?? null;
  if (!size) return DISK_YES;
  const adobe = diskHasAdobe(size, d?.adobe ?? passDiskOptions(d)[0]?.adobe);
  // "200 GB" never breaks inside (a non-breaking space).
  return `${DISK_YES} (${size}\u00a0GB)${adobe ? " with Adobe Premiere Pro + After Effects" : ""}`;
}

/** The pass highlighted as the pick (owner, 21 Dec 2026: Pro, with its own disk). */
export const PASS_PICK = "pro";

/** The one line a pass is understood by (owner, 21 Dec 2026), e.g.
 *  "100 hours on the RTX 5070 and your own disk. Use them within 30 days." */
export function passLine(p: Pick<BlockOfferPack, "hours" | "window_hours" | "disk">, gpu: string): string {
  const n = Math.round(p.hours * 10) / 10;
  return `${n} hours on the ${gpu}${p.disk?.included ? " and your own disk" : ""}. Use them within ${windowLabel(p.window_hours)}.`;
}

const passRank = (key: string) => {
  const i = PASS_ORDER.indexOf(key);
  return i < 0 ? PASS_ORDER.length : i;
};

/** The packs in PASS_ORDER (a stable sort: unknown keys keep the API's order, last). */
export function sortPacks<T extends { key: string }>(packs: T[]): T[] {
  return [...packs].sort((a, b) => passRank(a.key) - passRank(b.key));
}

/** "24 hours", "7 days", "30 days". */
export function windowLabel(windowHours: number): string {
  if (windowHours > 24 && windowHours % 24 === 0) {
    const d = windowHours / 24;
    return `${d} day${d === 1 ? "" : "s"}`;
  }
  return `${windowHours} hour${windowHours === 1 ? "" : "s"}`;
}

/** "8 hours", "1.5 hours". */
export function passHours(hours: number): string {
  const n = Math.round(hours * 10) / 10;
  return `${n} hour${n === 1 ? "" : "s"}`;
}

/** What one hour of the pass works out at, in the offer's currency. */
export function effectiveHourly(pack: BlockOfferPack, cur: Currency): string | null {
  if (!pack.hours) return null;
  return formatMoney(Math.round((pack.price / pack.hours) * 100) / 100, cur);
}

/** The visitor's currency list from the rate card; [] when absent. */
export function rateCardOffers(block: RateCardBlockBookings | null | undefined, cur: Currency): BlockOffer[] {
  const list = block?.offers?.[cur];
  return Array.isArray(list) ? list.filter((o) => Array.isArray(o.packs) && o.packs.length > 0) : [];
}
