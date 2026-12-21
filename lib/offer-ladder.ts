/**
 * The offer ladder (owner, 1 Dec 2026): what the price builder and the offer
 * sections show, read from the rate card's `offer_ladder` block and the
 * existing intro / pass blocks. Every number comes from the API; when a block
 * is missing its line or step is simply not drawn.
 *
 *   - First top-up: X% extra GPU credit, up to a cap (intro_offer / usd.intro_offer)
 *   - First month of My disk at first_month_percent off (an account's first disk)
 *   - Second top-up within window_days: percent extra, up to a cap
 *   - Passes (block_bookings), percent off per pack
 *   - Bulk tiers: every top-up from the first tier earns 5-15% extra
 *
 * Wording rule (owner): the top-up bonuses are "extra", never "off"; "off" is
 * only for the first disk month and the passes.
 */

import { diskSizeNote } from "@/lib/disk-adobe";
import { formatMoney, type Currency } from "@/lib/money";
import { rateCardOffers, sortPacks } from "@/lib/block-bookings";
import {
  cpuSpec,
  hourlyValue,
  introOfferFor,
  isPricedGpu,
  publicGpus,
  shortGpuName,
  storageSpec,
  type RateCard,
} from "@/lib/rate-card";

export type LadderDiskOptionApi = {
  size_gb: number;
  price: number;
  first_month_price?: number | null;
  currency?: string;
  available?: boolean;
  adobe?: boolean;
  note?: string | null;
};

export type LadderTierApi = { min?: number; min_rupees?: number; percent: number; bonus?: number; bonus_rupees?: number };

export type OfferLadderApi = {
  /** Loyalty perk (1 Dec 2026): +bonus_gb on the RTX 5080 My disk after min_paid lifetime; null while off. */
  loyalty?: { bonus_gb?: number | null; min_paid?: { INR?: number | null; USD?: number | null } | null } | null;
  disk?: {
    gpu_slug?: string | null;
    first_month_percent?: number | null;
    grace_days?: number | null;
    INR?: LadderDiskOptionApi[];
    USD?: LadderDiskOptionApi[];
  } | null;
  bulk_tiers?: { INR?: LadderTierApi[]; USD?: LadderTierApi[] } | null;
  second_topup?: {
    percent?: number | null;
    cap?: { INR?: number | null; USD?: number | null } | null;
    window_days?: number | null;
    validity_days?: number | null;
  } | null;
};

/** One disk size, in the viewer's currency. `firstMonth` is null when no first-month price applies. */
/** note: the one line under the size (6 Dec 2026: Adobe on 350 GB, not on 200 GB). */
export type DiskOption = { sizeGb: number; price: number; firstMonth: number | null; note: string };

export type DiskOffer = {
  /** The one GPU the disk is sold on (the RTX 5080 today). */
  gpuSlug: string | null;
  firstMonthPercent: number | null;
  graceDays: number | null;
  options: DiskOption[];
};

export type Tier = { min: number; percent: number };

export type SecondTopup = { percent: number; cap: number | null; windowDays: number | null; validityDays: number | null };

const num = (v: unknown): number | null => {
  const n = typeof v === "string" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
};

function ladderOf(card: RateCard | null | undefined): OfferLadderApi | null {
  const l = card?.offer_ladder;
  return l && typeof l === "object" ? l : null;
}

/** Disk options from any list of {size_gb, price, first_month_price, available}. */
export function diskOptions(list: LadderDiskOptionApi[] | null | undefined): DiskOption[] {
  if (!Array.isArray(list)) return [];
  return list
    .filter((o) => o && o.available !== false)
    .map((o) => {
      const price = num(o.price);
      const first = num(o.first_month_price);
      return price != null && price > 0 && num(o.size_gb)
        ? { sizeGb: Number(o.size_gb), price, firstMonth: first != null && first > 0 && first < price ? first : null, note: o.note ?? "", adobe: o.adobe }
        : null;
    })
    .filter((o): o is DiskOption & { adobe: boolean | undefined } => o != null)
    .sort((a, b) => a.sizeGb - b.sizeGb)
    .map((o, _i, all) => ({ sizeGb: o.sizeGb, price: o.price, firstMonth: o.firstMonth,
      note: diskSizeNote(o.sizeGb, all.map((x) => x.sizeGb), o.note, o.adobe) }));
}

/** The public My disk offer in `cur`, or null (no ladder block, feature off, no sizes on sale). */
export function ladderDisk(card: RateCard | null | undefined, cur: Currency): DiskOffer | null {
  const d = ladderOf(card)?.disk;
  if (!d) return null;
  const options = diskOptions(d[cur]);
  if (!options.length) return null;
  const pct = num(d.first_month_percent);
  return {
    gpuSlug: d.gpu_slug || null,
    firstMonthPercent: pct != null && pct > 0 ? pct : null,
    graceDays: num(d.grace_days),
    options,
  };
}

/** The one GPU new My disks are sold for (rate card offer_ladder.disk.gpu_slug), or null
 *  while unpublished. Existing disks on other cards (the A4000's, sales stopped 24 Nov
 *  2026) keep working; only NEW disk offers follow this. */
export function newDiskGpuSlug(card: RateCard | null | undefined): string | null {
  return ladderOf(card)?.disk?.gpu_slug || null;
}

/** The bulk tiers in `cur`, ascending; [] when unpublished. */
export function ladderBulkTiers(card: RateCard | null | undefined, cur: Currency): Tier[] {
  return tiersOf(ladderOf(card)?.bulk_tiers?.[cur]);
}

export function tiersOf(list: LadderTierApi[] | null | undefined): Tier[] {
  if (!Array.isArray(list)) return [];
  return list
    .map((t) => ({ min: num(t?.min ?? t?.min_rupees) ?? 0, percent: num(t?.percent) ?? 0 }))
    .filter((t) => t.min > 0 && t.percent > 0)
    .sort((a, b) => a.min - b.min);
}

/** The second-top-up terms in `cur`, or null while the offer is off. */
export function ladderSecond(card: RateCard | null | undefined, cur: Currency): SecondTopup | null {
  const s = ladderOf(card)?.second_topup;
  const pct = num(s?.percent);
  if (!s || pct == null || pct <= 0) return null;
  const cap = num(s.cap?.[cur]);
  return { percent: pct, cap: cap != null && cap > 0 ? cap : null, windowDays: num(s.window_days), validityDays: num(s.validity_days) };
}

/** The loyalty perk in `cur`, or null while it is off. */
export function ladderLoyalty(card: RateCard | null | undefined, cur: Currency): { bonusGb: number; minPaid: number } | null {
  const l = ladderOf(card)?.loyalty;
  const gb = num(l?.bonus_gb);
  const min = num(l?.min_paid?.[cur]);
  if (!l || gb == null || gb <= 0 || min == null || min <= 0) return null;
  return { bonusGb: gb, minPaid: min };
}

/** The bonus percent that a top-up of `amount` reaches on the bulk ladder (0 below the first tier). */
export function tierPercent(amount: number, tiers: Tier[]): number {
  let pct = 0;
  for (const t of tiers) if (amount >= t.min) pct = t.percent;
  return pct;
}

/** A GPU card in the builder. */
/** `spec`: "16 GB VRAM · 48 GB RAM"; `cpu`: "AMD Ryzen 7 9700X, 14 vCPU"; `disk`: "250 GB NVMe". */
export type BuilderGpu = { slug: string; name: string; spec: string; cpu: string; disk: string; badge: string | null; rate: number };

export function builderGpus(card: RateCard | null | undefined, cur: Currency): BuilderGpu[] {
  return publicGpus(card ?? null)
    .filter(isPricedGpu)
    .map((g) => {
      const rate = hourlyValue(g, cur, card ?? null);
      return rate != null && rate > 0
        ? {
            slug: g.slug,
            name: shortGpuName(g.name),
            spec: `${g.vram_gb} GB VRAM · ${g.ram_gb} GB RAM`,
            cpu: cpuSpec(g),
            disk: `${storageSpec(g.storage_gb)} NVMe`,
            badge: g.badge ?? null,
            rate,
          }
        : null;
    })
    .filter((g): g is BuilderGpu => g != null);
}

/** The first-top-up bonus as the builder needs it, or null when no percent offer runs in `cur`. */
export type IntroBonus = { percent: number; cap: number | null; min: number; validityDays: number | null };

export function introBonus(card: RateCard | null | undefined, cur: Currency): IntroBonus | null {
  const o = introOfferFor(card ?? null, cur);
  if (!o || !o.bonusPercent || o.bonusPercent <= 0) return null;
  return { percent: o.bonusPercent, cap: o.bonusCap && o.bonusCap > 0 ? o.bonusCap : null, min: o.price, validityDays: o.validityDays };
}

/** The smallest first top-up in `cur`, from the rate card; null when unknown. */
export function firstTopupMin(card: RateCard | null | undefined, cur: Currency): number | null {
  if (!card) return null;
  if (cur === "USD") {
    const u = card.usd;
    return num(u?.topup_min_first) ?? num(u?.topup_min) ?? null;
  }
  return num(card.wallet?.min_first_topup_rupees) ?? num(card.wallet?.min_topup_rupees) ?? null;
}

/** The largest top-up in `cur`, from the rate card; null when unknown. */
export function topupMax(card: RateCard | null | undefined, cur: Currency): number | null {
  if (!card) return null;
  return cur === "USD" ? num(card.usd?.topup_max) : num(card.wallet?.max_topup_rupees);
}

/** Passes in `cur`: [{gpu: "RTX 5080", packs: [{label, hours, pct}]}]; [] while passes are off. */
export function ladderPasses(card: RateCard | null | undefined, cur: Currency) {
  return rateCardOffers(card?.block_bookings, cur).map((o) => ({
    gpu: shortGpuName(o.profile_name),
    packs: sortPacks(o.packs)
      .filter((p) => p.hours > 0)
      .map((p) => ({ label: p.label, hours: p.hours, pct: p.discount_pct })),
  }));
}

/** Whole rupees, cents for dollars, as the API's amounts are. */
export function roundMoney(v: number, cur: Currency, up = false): number {
  if (cur === "USD") return (up ? Math.ceil(v * 100 - 1e-9) : Math.round(v * 100)) / 100;
  return up ? Math.ceil(v - 1e-9) : Math.round(v);
}

export const money = (v: number, cur: Currency) => formatMoney(v, cur);

/** "1st", "2nd", "23rd". */
export function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

/** What a visitor's builder needs, from the public rate card, in `cur`: serialisable for a client sheet. */
export type VisitorBuilderData = {
  currency: Currency;
  gpus: BuilderGpu[];
  disk: DiskOffer | null;
  intro: IntroBonus | null;
  tiers: Tier[];
  minTopup: number | null;
  maxTopup: number | null;
};

export function visitorBuilderData(card: RateCard | null | undefined, cur: Currency): VisitorBuilderData | null {
  const gpus = builderGpus(card, cur);
  if (!gpus.length) return null;
  return {
    currency: cur,
    gpus,
    disk: ladderDisk(card, cur),
    intro: introBonus(card, cur),
    tiers: ladderBulkTiers(card, cur),
    minTopup: firstTopupMin(card, cur),
    maxTopup: topupMax(card, cur),
  };
}
