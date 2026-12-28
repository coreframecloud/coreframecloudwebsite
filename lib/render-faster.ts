/**
 * Site-wide links into the "speed up your render" cluster (owner, 28 Dec 2026:
 * "Render faster. Get your time back." is the one thing Coreframe is known for).
 *
 * Every page that is not the guide itself links to /guides/speed-up-render and
 * to /warm-up. The anchor words vary by page, picked from the path so a page
 * always shows the same words (no hydration mismatch, stable for crawlers),
 * instead of thousands of identical "click here" links.
 *
 * No render-time numbers or speed multiples in any anchor.
 */

export const SPEED_UP_PATH = "/guides/speed-up-render";
export const WARM_UP_PATH = "/warm-up";

const GUIDE_ANCHORS = [
  "How to speed up your render",
  "Make your renders finish sooner",
  "Why your render is slow, and the fixes",
  "Render faster without a new PC",
  "Settings that speed up a render",
  "Running out of time on a render?",
  "Get your time back on renders",
  "How to render faster",
] as const;

const WARM_UP_ANCHORS = [
  "Try it on one real file",
  "Start small with The Warm-up",
  "Test your heaviest scene",
  "See if it fits your project",
] as const;

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** Pages that must not link to themselves (or where the link adds nothing). */
const SKIP = new Set<string>([SPEED_UP_PATH, WARM_UP_PATH]);

/**
 * `slot` separates two links on one page (the byline and the related links),
 * so the same page never shows the same anchor words twice.
 */
export function renderFasterAnchors(path: string, slot = 0): { guide: string; warmUp: string } | null {
  if (SKIP.has(path)) return null;
  const h = hash(path) + slot * 3;
  return {
    guide: GUIDE_ANCHORS[h % GUIDE_ANCHORS.length],
    warmUp: WARM_UP_ANCHORS[(h >>> 8) % WARM_UP_ANCHORS.length],
  };
}

export const RENDER_FASTER_GUIDE_ANCHORS = GUIDE_ANCHORS;
