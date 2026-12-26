/**
 * What is installed on a workstation, in ONE place (owner, 21 Dec 2026).
 *
 * Verified on the Proxmox cluster (RTX 5070 / RTX 5080), base image v9 of
 * 16 Dec 2026 (v10, 26 Dec 2026: Unreal Engine 5.8.4 reinstalled by the Epic
 * Games Launcher with MetaHuman Creator Core Data, Fab and Quixel Bridge):
 *   cf-base-win11-20261216-v9-vsreg               250 GB, WITH Adobe
 *   cf-base-win11-200g-20261216-v9-vsreg-noadobe  200 GB, WITHOUT Adobe
 *
 *   Every machine: Windows 11 Pro and BASE_APPS.
 *   Adobe (ADOBE_APPS): the 250 GB fresh machine (one-time sessions: hourly use
 *   and passes without an own disk) and own disks of 350 GB or more. NOT on a
 *   200 GB own disk. Customers sign in with their own Adobe account; we never
 *   sell Adobe licences.
 *
 * Used by the pass "i" pop-up (components/pricing/software-info.tsx), the Side
 * Project's "What's included" (pack-included.tsx), /apps (software-catalogue)
 * and the software pages. Change this list only when the base image changes.
 */

import { diskHasAdobe } from "@/lib/disk-adobe";
import { passDiskOptions, type BlockOfferPack } from "@/lib/block-bookings";

export const WINDOWS_EDITION = "Windows 11 Pro";

export const BASE_APPS = ["Blender", "Unreal Engine 5.8", "MetaHuman Creator (Core Data included)", "Epic Games Launcher", "Twinmotion", "D5 Render", "Visual Studio 2022 C++ tools"];
export const ADOBE_APPS = ["Adobe Premiere Pro", "Adobe After Effects", "Adobe Media Encoder", "Adobe Creative Cloud app"];

/** The one short licence line wherever the Adobe apps are listed. */
export const ADOBE_SIGN_IN = "Adobe apps: sign in with your own Adobe account.";

/** The fresh machine a one-time session starts from (the 250 GB base, with Adobe). */
export const FRESH_MACHINE_GB = 250;

/** The installed list for a machine with or without Adobe, Adobe first. */
export function installedApps(adobe: boolean): string[] {
  return adobe ? [...ADOBE_APPS, ...BASE_APPS] : BASE_APPS;
}

/** What the pass "i" pop-up needs (plain data, so a server tile can pass it to the client button). */
export type PassSoftware = {
  /** "Pro": the pass's name, for the button's label and the pop-up's title. */
  pass: string;
  adobe: boolean;
  /** The included own disk's size; null = a fresh machine every session. */
  diskGb: number | null;
  /** Optional add-on disk sizes without Adobe (Steady: 200 GB), smallest first. */
  noAdobeSizes: number[];
};

/** From the pass's own numbers: an included disk decides by its size (or the API's
 *  adobe flag); no included disk = the 250 GB fresh machine, which carries Adobe. */
export function passSoftware(p: Pick<BlockOfferPack, "disk"> & { label?: string }, name = p.label ?? "this pass"): PassSoftware {
  const d = p.disk;
  const opts = passDiskOptions(d);
  if (d?.included) {
    const size = d.size_gb ?? opts[0]?.size_gb ?? null;
    if (size) return { pass: name, adobe: diskHasAdobe(size, opts[0]?.adobe ?? d.adobe), diskGb: size, noAdobeSizes: [] };
  }
  const noAdobeSizes = opts
    .filter((o) => !diskHasAdobe(o.size_gb, o.adobe))
    .map((o) => o.size_gb)
    .sort((a, b) => a - b);
  return { pass: name, adobe: diskHasAdobe(FRESH_MACHINE_GB), diskGb: null, noAdobeSizes };
}
