"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

/**
 * Sliding tab indicator (owner, 28 Dec 2026: "13 animations" reel, no. 2).
 *
 * One pill sits under the selected tab and glides to the next one instead of
 * the highlight jumping. It is measured from the selected tab, so it never
 * guesses widths. Before the first measure (server HTML, no JS) the selected
 * tab paints its own fill, so nothing is missing and nothing shifts; once
 * measured, `ready` hands the fill to the pill. It is a CSS transition
 * (.cf-tab-pill, app/motion.css), so a fast second click reverses it from
 * where it is. Instant under reduced motion.
 *
 * Usage: put `ref` on the tab list (position: relative), mark the selected
 * tab with aria-selected / aria-pressed / data-active="true", and render
 * <span className="cf-tab-pill" {...pill} /> as the list's first child.
 */
type PillProps = { style: CSSProperties | undefined; "data-anim": "" | undefined; "aria-hidden": true };
export function useTabPill<T extends HTMLElement>(key: unknown): { ref: RefObject<T | null>; pill: PillProps; ready: boolean } {
  const ref = useRef<T | null>(null);
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  useLayoutEffect(() => {
    const list = ref.current;
    if (!list) return;
    const measure = () => {
      const on = list.querySelector<HTMLElement>('[aria-selected="true"], [aria-pressed="true"], [data-active="true"]');
      if (!on) return setBox(null);
      setBox({ x: on.offsetLeft, y: on.offsetTop, w: on.offsetWidth, h: on.offsetHeight });
    };
    measure();
    // Web fonts or a wider viewport change the tab widths: follow them.
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    ro?.observe(list);
    return () => ro?.disconnect();
  }, [key]);

  // The first placement must not slide in from the corner: transitions switch
  // on one frame after the pill has been placed.
  const placed = box != null;
  const [anim, setAnim] = useState(false);
  useEffect(() => {
    if (!placed || anim) return;
    const id = requestAnimationFrame(() => setAnim(true));
    return () => cancelAnimationFrame(id);
  }, [placed, anim]);

  const style: CSSProperties | undefined = box
    ? { width: box.w, height: box.h, transform: `translate(${box.x}px, ${box.y}px)` }
    : { opacity: 0 };
  return { ref, pill: { style, "data-anim": anim ? "" : undefined, "aria-hidden": true }, ready: placed };
}

/**
 * Which way content should slide when a tab or step changes (reel no. 9):
 * "next" when the index grows (enters from the right), "prev" when it shrinks
 * (from the left), null before the first change so nothing animates on load.
 */
export function useSlideDir(index: number): "next" | "prev" | null {
  const [s, setS] = useState<{ at: number; dir: "next" | "prev" | null }>({ at: index, dir: null });
  if (s.at !== index) {
    const n = { at: index, dir: index > s.at ? ("next" as const) : ("prev" as const) };
    setS(n);
    return n.dir;
  }
  return s.dir;
}
