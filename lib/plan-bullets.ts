/**
 * The feature bullets on every plan tile (owner, 21 Dec 2026: "brief bullet
 * points, never sentences"). One builder per plan kind, so the /pricing band,
 * the pass tiles, the pack cards and the checkout page say the same words.
 * Every number comes from the rate card / gpu-extras offer; nothing is typed.
 *
 *   mark "yes": blue tick (Mark), "no": red cross, absent: a plain dot.
 */

import { shortGpuName } from "@/lib/rate-card";
import { DISK_NO, diskYesText, passDiskOptions, windowLabel, type BlockOfferPack } from "@/lib/block-bookings";
import { diskHasAdobe } from "@/lib/disk-adobe";
import { packAdobe, packCards, type ProjectPackOffer } from "@/lib/project-pack";
import { passSoftware, type PassSoftware } from "@/lib/installed-software";
import type { StarterOffer } from "@/lib/starter-offer";

export type PlanBullet = {
  text: string;
  mark?: "yes" | "no";
  /** The disk line of a pass: an "i" that lists the installed software (owner, 21 Dec 2026). */
  software?: PassSoftware;
};

/** "RTX 5070" from "NVIDIA GeForce RTX 5070 12 GB" (the band's switch labels). */
export function cardLabel(profileName: string): string {
  return shortGpuName(profileName.replace(/^NVIDIA\s+(GeForce\s+)?/i, ""));
}

/** A GPU name that never breaks inside ("RTX 5070" stays on one line). */
const nb = (gpu: string) => gpu.replace(/ /g, "\u00a0");

const hoursText = (h: number) => {
  const n = Math.round(h * 10) / 10;
  return `${n} hour${n === 1 ? "" : "s"}`;
};

/** Steady / Pro / Studio: hours on the card, own disk (its size and Adobe from the
 *  rate card) or a fresh machine, the window. The disk line carries the pass's
 *  installed-software "i" (lib/installed-software.ts). */
export function passBullets(p: Pick<BlockOfferPack, "hours" | "window_hours" | "disk"> & { label?: string }, gpu: string): PlanBullet[] {
  const software = passSoftware(p);
  return [
    { text: `${hoursText(p.hours)} on ${nb(gpu)}` },
    p.disk?.included ? { text: diskYesText(p.disk), mark: "yes", software } : { text: DISK_NO, mark: "no", software },
    { text: `Valid for ${windowLabel(p.window_hours)}` },
  ];
}

/** The Side Project: "10 hours on RTX 5070 (or 6 hours on RTX 5080)", My disk, Adobe when the API says so, the days.
 *  An offer already on one card (packOnCard) names only that card. */
export function packBullets(o: ProjectPackOffer): PlanBullet[] {
  const cards = o.chosen ? [{ hours: o.hours, gpu_name: o.gpu_name }] : packCards(o);
  const [first, ...rest] = cards;
  const hours = `${hoursText(first.hours)} on ${nb(shortGpuName(first.gpu_name))}${
    rest.length ? ` (or ${rest.map((c) => `${hoursText(c.hours)} on ${nb(shortGpuName(c.gpu_name))}`).join(", or ")})` : ""
  }`;
  return [
    { text: hours },
    { text: `My disk ${o.disk_gb} GB`, mark: "yes" },
    ...(packAdobe(o) ? [{ text: "Adobe Premiere Pro + After Effects installed" }] : []),
    { text: `Valid for ${o.days} days` },
  ];
}

/** The Warm-up: minutes on its card, the days. */
export function warmUpBullets(
  o: Pick<StarterOffer, "minutes" | "gpu_name" | "days"> & Partial<Pick<StarterOffer, "disk_included" | "disk_gb">>,
): PlanBullet[] {
  return [
    { text: `${o.minutes} minutes on ${nb(shortGpuName(o.gpu_name))}` },
    // The Warm-up's own disk (owner, 27 Dec 2026), ticked like The Side Project's.
    ...(o.disk_included && o.disk_gb ? [{ text: `My disk ${o.disk_gb} GB for ${o.days} days`, mark: "yes" as const }] : []),
    { text: `Valid for ${o.days} days` },
  ];
}

/** "Save 24%" from the API's discount_pct, rounded down (owner, 21 Dec 2026); null without one. */
export function saveTag(discountPct: number | null | undefined): string | null {
  const n = Math.floor(Number(discountPct) || 0);
  return n > 0 ? `Save ${n}%` : null;
}

/** The one extra badge a pass may carry beside its saving (owner, 21 Dec 2026), from the
 *  numbers: an included disk with Adobe ("350 GB disk + Adobe"), an included disk
 *  without ("Own disk included"), else a longer window than the shortest pass on that
 *  card ("2× the time"); else none. */
export function passExtraTag(
  p: Pick<BlockOfferPack, "window_hours" | "disk">,
  all: Pick<BlockOfferPack, "window_hours">[],
): string | null {
  if (p.disk?.included) {
    const size = p.disk.size_gb ?? passDiskOptions(p.disk)[0]?.size_gb ?? null;
    return size && diskHasAdobe(size, p.disk.adobe) ? `${size} GB disk + Adobe` : "Own disk included";
  }
  const shortest = Math.min(...all.map((x) => x.window_hours).filter((h) => h > 0));
  if (!(shortest > 0) || !(p.window_hours > shortest)) return null;
  const r = Math.round((p.window_hours / shortest) * 10) / 10;
  return `${r}× the time`;
}
