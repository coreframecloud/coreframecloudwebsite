"use client";

import { useEffect } from "react";

/**
 * The site's one motion runtime (18 Oct 2026; plan: plans/site-motion-20261018.md).
 * Mounted once in the root layout. Everything it drives is styled in
 * app/motion.css; this file only decides WHEN.
 *
 *  1. Reveal: elements marked `data-cf-reveal` (the homepage's <Reveal>) and,
 *     on every other page, each direct child of a `.cf-section` column fade up
 *     once as they scroll in. Card grids and `data-cf-steps` lists stagger
 *     their children instead (React Bits' AnimatedList / Stepper look).
 *  2. Spotlight: a soft light follows a fine pointer over cards (React Bits'
 *     SpotlightCard look) and over the /pricing dot grid.
 *
 * Never hidden without JS: only this script adds .cf-reveal, and only to
 * elements that are below the fold when it runs, so whatever is on screen at
 * load (the LCP headline, the hero image) never animates in. Under
 * prefers-reduced-motion it does nothing at all. The classes come off again
 * once an entrance has finished, so hover effects never inherit its delays.
 */
const REDUCE = "(prefers-reduced-motion: reduce)";
const SPOT = ".cf-card, .cfh-card, [data-cf-spot], [data-cf-dots]";

export function ScrollReveal() {

  // 1. Reveal: REMOVED 1 Dec 2026 (owner: no fade-in on scroll anywhere;
  // content is visible at once). This runtime no longer adds .cf-reveal, so
  // the reveal rules in app/motion.css match nothing and <Reveal> wrappers
  // render as plain blocks.

  // 2. Spotlight: one delegated, rAF-throttled pointer listener.
  useEffect(() => {
    if (window.matchMedia(REDUCE).matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0;
    let last: PointerEvent | null = null;
    const paint = () => {
      raf = 0;
      const e = last;
      if (!e || !(e.target instanceof Element)) return;
      const el = e.target.closest<HTMLElement>(SPOT);
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${Math.round(e.clientX - r.left)}px`);
      el.style.setProperty("--my", `${Math.round(e.clientY - r.top)}px`);
    };
    const onMove = (e: PointerEvent) => {
      last = e;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
