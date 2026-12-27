/**
 * "We save time for (who): (how)." The approved lines under the brand line
 * "Render faster. Get your time back." (owner, 27 Dec 2026). No prices and no
 * render-time claims. Kept free of "use client" so server components (the
 * static list on a home layout) and the rotating line read the same words.
 */
export type SaveTimeStatement = { who: string; how: string };

export const SAVE_TIME_STATEMENTS: SaveTimeStatement[] = [
  { who: "architects", how: "show client changes in the meeting, not the next day" },
  { who: "graphic designers", how: "open the heaviest files without the wait" },
  { who: "animators", how: "render the whole shot while they keep working" },
  { who: "VFX artists", how: "finish simulations and renders sooner" },
  { who: "video editors", how: "export 4K timelines without the wait" },
  { who: "game developers", how: "build and test in Unreal without waiting on their PC" },
];

/** The brand line's two halves and its kicker, for every place that sets them in type. */
export const BRAND_KICKER = "Running out of time?";
export const BRAND_LINE_A = "Render faster.";
export const BRAND_LINE_B = "Get your time back.";
/** What a screen reader hears after the brand line (the rotating line is aria-hidden). */
export const BRAND_SR_LINE =
  "We save time for architects, graphic designers, animators, VFX artists, video editors and game developers with a powerful GPU workstation you use from any laptop.";
