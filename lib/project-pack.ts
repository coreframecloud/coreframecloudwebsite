/**
 * Small project pack (owner, 5 Dec 2026; API services/project_pack.py).
 *
 * One purchase for new accounts: hours on the RTX 5080 within a few days plus
 * My disk for the same days. The API sends the numbers and the terms; this
 * file only names the shapes and words a short summary from them.
 */

import { diskHasAdobe } from "@/lib/disk-adobe";
import { formatMoney, type Currency } from "@/lib/money";

export type ProjectPackMine = {
  id: number;
  status: "paid" | "active" | "ended" | string;
  currency: string;
  price: number;
  hours: number;
  days: number;
  disk_gb: number;
  hours_left: number;
  starts_at: string | null;
  expires_at: string | null;
  keep_until: string | null;
  disk_status: string | null;
  locked: boolean;
  kept: boolean;
  disk_removed: boolean;
  can_keep: boolean;
  keep_price: number;
  monthly_price: number;
  activating: boolean;
};

export type ProjectPackOffer = {
  key: string;
  label: string;
  price: number;
  currency: string;
  hours: number;
  days: number;
  disk_gb: number;
  /** 6 Dec 2026: the pack disk is 350 GB with Adobe Premiere Pro and After Effects installed. */
  adobe?: boolean;
  gpu_name: string;
  profile_slug: string | null;
  keep_price: number;
  monthly_price: number;
  keep_days: number;
  list_value: number | null;
  terms: string[];
  for_new_accounts: boolean;
  eligible?: boolean;
  reason?: string | null;
  message?: string | null;
  mine?: ProjectPackMine | null;
};

/** The rate card's block: one offer per currency. */
export type RateCardProjectPack = Partial<Record<Currency, ProjectPackOffer | null>>;

export function packSummary(o: Pick<ProjectPackOffer, "hours" | "days" | "disk_gb" | "gpu_name"> & { adobe?: boolean }): string {
  return `${o.hours} hours on the ${o.gpu_name} and My disk ${o.disk_gb} GB${packAdobe(o) ? " with Adobe Premiere Pro and After Effects installed" : ""}, for ${o.days} days.`;
}

/** The pack disk carries Adobe (API flag; older replies: by size). */
export function packAdobe(o: { disk_gb: number; adobe?: boolean }): boolean {
  return diskHasAdobe(o.disk_gb, o.adobe);
}

export function packOfferFor(block: RateCardProjectPack | null | undefined, cur: Currency): ProjectPackOffer | null {
  const o = block?.[cur];
  return o && typeof o.price === "number" && o.price > 0 ? o : null;
}

export function keepLine(o: { keep_price: number; monthly_price: number }, cur: Currency): string {
  return `${formatMoney(o.keep_price, cur)} for the first month, then ${formatMoney(o.monthly_price, cur)} a month`;
}
