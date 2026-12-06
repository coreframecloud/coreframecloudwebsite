/**
 * Disk size = image category (owner, 6 Dec 2026). My disk 350 GB clones the
 * image with Adobe Premiere Pro, After Effects and Media Encoder installed;
 * 200 GB has no Adobe, so more of it is free space. The API sends `adobe`
 * and a one-line `note` with each own-node disk size; the fallback below is
 * only for an older API reply.
 */

export const ADOBE_LINE = "Adobe Premiere Pro and After Effects installed.";

/** Sizes at or above the normal 250 GB base carry Adobe. */
export function diskHasAdobe(sizeGb: number, apiFlag?: boolean | null): boolean {
  return typeof apiFlag === "boolean" ? apiFlag : sizeGb >= 250;
}

/** The one short line under a disk size in a picker. */
export function diskSizeNote(sizeGb: number, allSizes: number[] = [], apiNote?: string | null, apiFlag?: boolean | null): string {
  if (apiNote) return apiNote;
  if (diskHasAdobe(sizeGb, apiFlag)) return ADOBE_LINE;
  const bigger = allSizes.filter((s) => diskHasAdobe(s));
  return `Install Adobe yourself, or pick ${bigger.length ? Math.min(...bigger) : 350} GB to have it ready.`;
}
