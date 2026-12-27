"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

/** Menus, dialogs and sheets close faster than they open (owner, 27 Dec 2026): open 250 ms, close 150 ms. */
export const OPEN_MS = 250;
export const EXIT_MS = 150;

/**
 * Plays the exit before a dialog or menu goes away. Put `data-closing={closing}`
 * on the animated element (app/motion.css runs the 150 ms close on it), and send
 * Escape, backdrop clicks and close buttons through `requestClose`. Under reduced
 * motion it closes at once. A second request while closing is ignored.
 */
export function useExit<A extends unknown[]>(onClose: (...args: A) => void, ms: number = EXIT_MS) {
  const [closing, setClosing] = useState(false);
  const reduced = usePrefersReducedMotion();
  const latest = useRef(onClose);
  const timer = useRef<number | null>(null);
  useEffect(() => {
    latest.current = onClose;
  });
  useEffect(
    () => () => {
      if (timer.current != null) window.clearTimeout(timer.current);
    },
    [],
  );
  const requestClose = useCallback(
    (...args: A) => {
      if (timer.current != null) return;
      if (reduced || ms <= 0) {
        latest.current(...args);
        return;
      }
      setClosing(true);
      timer.current = window.setTimeout(() => {
        timer.current = null;
        setClosing(false);
        latest.current(...args);
      }, ms);
    },
    [reduced, ms],
  );
  return { closing, requestClose };
}
