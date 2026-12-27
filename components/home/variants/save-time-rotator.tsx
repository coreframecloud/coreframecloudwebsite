"use client";

/**
 * The rotating "We save time for (who): (how)" line for the home layouts under
 * review (27 Dec 2026). Same words and timing as components/home/hero-rotator.tsx,
 * without the flip sound or its "Sound on" button (owner, 27 Dec 2026: it ate
 * space on the first screen).
 *
 * Two lines, always: "We save time for (who):" and, tight under it, the
 * (how). Only the shown statement takes up space (the others sit on top of it,
 * hidden), so the block is never taller than the words in it: no reserved
 * empty line under a short statement. When the next statement is a line
 * taller or shorter (phones), the block's height eases to it in 250 ms.
 * Who and how change together, so the second line is never left empty.
 *
 * The block is aria-hidden: the H1
 * carries the same audiences for screen readers. Nothing moves under reduced
 * motion (the first statement stays), and the rotation pauses while the line
 * is off screen, the tab is hidden, or the pointer is over it.
 */

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { SAVE_TIME_STATEMENTS } from "@/lib/save-time";

const HOLD_MS = 2800;
const subscribeNever = () => () => {};

export function SaveTimeRotator({
  className = "",
  whoClassName = "font-semibold",
  howClassName = "text-ink-2",
}: {
  /** Type and measure of the line (size, family, alignment). */
  className?: string;
  whoClassName?: string;
  howClassName?: string;
}) {
  const [active, setActive] = useState(0);
  const hydrated = useSyncExternalStore(subscribeNever, () => true, () => false);
  const reduced = usePrefersReducedMotion();
  const moving = hydrated && !reduced;
  const root = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const visible = useRef(true);
  const items = useRef<(HTMLParagraphElement | null)[]>([]);
  const [height, setHeight] = useState<number | null>(null);

  // The block's height follows the shown statement (it is the one in the flow).
  useLayoutEffect(() => {
    const el = items.current[active];
    if (!el) return;
    const measure = () => setHeight(el.offsetHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [active]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = root.current;
    const io = el
      ? new IntersectionObserver(([e]) => {
          visible.current = e.isIntersecting;
        })
      : null;
    if (el && io) io.observe(el);
    const id = window.setInterval(() => {
      if (paused.current || !visible.current || document.hidden) return;
      setActive((i) => (i + 1) % SAVE_TIME_STATEMENTS.length);
    }, HOLD_MS);
    return () => {
      window.clearInterval(id);
      io?.disconnect();
    };
  }, []);

  const fade = (on: boolean): React.CSSProperties => ({
    opacity: on ? 1 : 0,
    transform: on ? "translateY(0)" : "translateY(0.3em)",
    transition: moving ? "opacity 250ms cubic-bezier(.2,.7,.2,1), transform 250ms cubic-bezier(.2,.7,.2,1)" : "none",
  });

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="relative"
      style={{
        height: height ?? undefined,
        transition: moving ? "height 250ms cubic-bezier(.2,.7,.2,1)" : "none",
      }}
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
    >
      {SAVE_TIME_STATEMENTS.map((s, i) => {
        const on = i === active;
        return (
          <p
            key={s.who}
            ref={(el) => {
              items.current[i] = el;
            }}
            className={`${className} ${on ? "relative" : "absolute inset-x-0 top-0"}`}
            style={{ visibility: on ? "visible" : "hidden" }}
          >
            <span className="block">
              We save time for{" "}
              <span style={fade(on)} className="inline-block">
                <span className={whoClassName}>{s.who}</span>:
              </span>
            </span>
            <span style={fade(on)} className={`block ${howClassName}`}>
              {s.how}.
            </span>
          </p>
        );
      })}
    </div>
  );
}
