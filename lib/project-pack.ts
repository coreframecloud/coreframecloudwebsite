/**
 * Small project pack, shown to customers as "The Side Project" (owner, 5 Dec
 * 2026, renamed 21 Dec 2026; API services/project_pack.py). Keys stay "project_pack".
 *
 * One purchase for new accounts: hours on a GPU within a few days plus My disk
 * for the same days. Owner 8 Dec 2026: the same price on the RTX 5070 with more
 * hours; the API lists each card in `cards`, cheapest first, and the buyer picks one. The API sends the numbers and the terms; this
 * file only names the shapes and words a short summary from them.
 */

import { diskHasAdobe } from "@/lib/disk-adobe";
import { formatMoney, type Currency } from "@/lib/money";

/** The customer-facing name (owner, 21 Dec 2026). */
export const PACK_NAME = "The Side Project";

export type ProjectPackMine = {
  id: number;
  status: "paid" | "active" | "ended" | string;
  currency: string;
  price: number;
  hours: number;
  days: number;
  disk_gb: number;
  /** The card the hours are on (8 Dec 2026); older replies: the RTX 5080. */
  profile_slug?: string | null;
  gpu_name?: string | null;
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
  /** Every card the pack is sold on, cheapest first (8 Dec 2026). Absent on older replies. */
  cards?: ProjectPackCardOption[] | null;
  /** Set by packOnCard(): this offer is one card's, not the choice of cards. */
  chosen?: boolean;
};

export type ProjectPackCardOption = {
  profile_slug: string;
  gpu_name: string;
  hours: number;
  hourly_rate?: number | null;
  list_value: number | null;
  terms: string[];
};

/** The cards to choose from, cheapest first; one entry for an older reply. */
export function packCards(o: ProjectPackOffer): ProjectPackCardOption[] {
  const list = (o.cards ?? []).filter((c) => c && c.profile_slug && c.hours > 0);
  if (list.length) return list;
  return [{ profile_slug: o.profile_slug ?? "", gpu_name: o.gpu_name, hours: o.hours, list_value: o.list_value, terms: o.terms }];
}

/** The offer on one card (default: the first, the cheapest), with that card's hours, value and terms. */
export function packOnCard(o: ProjectPackOffer, slug?: string | null): ProjectPackOffer {
  const cards = packCards(o);
  const c = cards.find((x) => x.profile_slug === slug) ?? cards[0];
  return { ...o, profile_slug: c.profile_slug || o.profile_slug, gpu_name: c.gpu_name, hours: c.hours,
           list_value: c.list_value, terms: c.terms?.length ? c.terms : o.terms, chosen: true };
}

/** "10 hours on the RTX 5070 or 6 hours on the RTX 5080". */
export function packHoursLine(o: ProjectPackOffer, short = false): string {
  const cards = o.chosen ? [{ hours: o.hours, gpu_name: o.gpu_name }] : packCards(o);
  const unit = short ? " h" : " hours";
  return cards.map((c) => `${c.hours}${unit} on the ${c.gpu_name}`).join(" or ");
}

/** The rate card's block: one offer per currency. */
export type RateCardProjectPack = Partial<Record<Currency, ProjectPackOffer | null>>;

export function packSummary(o: Pick<ProjectPackOffer, "hours" | "days" | "disk_gb" | "gpu_name"> &
  Partial<Pick<ProjectPackOffer, "cards" | "chosen" | "profile_slug" | "list_value" | "terms">> & { adobe?: boolean }): string {
  const hoursLine = o.cards ? packHoursLine(o as ProjectPackOffer) : `${o.hours} hours on the ${o.gpu_name}`;
  return `${hoursLine} and My disk ${o.disk_gb} GB${packAdobe(o) ? " with Adobe Premiere Pro and After Effects installed" : ""}, for ${o.days} days.`;
}

/** The pack disk carries Adobe (API flag; older replies: by size). */
export function packAdobe(o: { disk_gb: number; adobe?: boolean }): boolean {
  return diskHasAdobe(o.disk_gb, o.adobe);
}

export function packOfferFor(block: RateCardProjectPack | null | undefined, cur: Currency): ProjectPackOffer | null {
  const o = block?.[cur];
  return o && typeof o.price === "number" && o.price > 0 ? { ...o, label: PACK_NAME } : null;
}

export function keepLine(o: { keep_price: number; monthly_price: number }, cur: Currency): string {
  return `${formatMoney(o.keep_price, cur)} for the first month, then ${formatMoney(o.monthly_price, cur)} a month`;
}
