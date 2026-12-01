"use client";

import { useSyncExternalStore } from "react";

/**
 * The GPU picked in the "Build your workstation" builder, shared with the GPU
 * list's "Choose" buttons on the same page (owner, 1 Dec 2026: one way to pay,
 * on the page; a row's Choose selects that GPU in the builder and scrolls up
 * to it). Module state: one builder per page.
 */

let picked: string | null = null;
const listeners = new Set<() => void>();

export function pickBuilderGpu(slug: string): void {
  picked = slug;
  listeners.forEach((l) => l());
}

export function useBuilderGpu(): string | null {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    () => picked,
    () => null,
  );
}

/** Select `slug` in the builder and bring the builder (#build) into view. */
export function chooseInBuilder(slug: string): void {
  pickBuilderGpu(slug);
  const el = document.getElementById("build");
  if (!el) return;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}
