"use client";

/**
 * The rotating "We save time for (who): (how)" line for the home layouts under
 * review (27 Dec 2026). Same words and timing as components/home/hero-rotator.tsx,
 * without the flip sound or its "Sound on" button (owner, 27 Dec 2026: it ate
 * space on the first screen).
 *
 * Every statement sits in the same grid cell, so the block is as tall as the
 * longest one and nothing below it jumps. The block is aria-hidden: the H1
 * carries the same audiences for screen readers. Nothing moves under reduced
 * motion (the first statement stays), and the rotation pauses while the line
 * is off screen, the tab is hidden, or the pointer is over it.
 */

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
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

  const part = (i: number, delay: number): React.CSSProperties => {
    const on = i === active;
    return {
      opacity: on ? 1 : 0,
      transform: on ? "translateY(0)" : "translateY(0.35em)",
      transition: moving
        ? `opacity 380ms cubic-bezier(.2,.7,.2,1) ${on ? delay : 0}ms, transform 420ms cubic-bezier(.2,.7,.2,1) ${on ? delay : 0}ms`
        : "none",
    };
  };

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="grid"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
    >
      {SAVE_TIME_STATEMENTS.map((s, i) => (
        <p key={s.who} className={className} style={{ gridArea: "1 / 1", visibility: i === active ? "visible" : "hidden" }}>
          We save time for{" "}
          <span style={part(i, 0)} className="inline-block">
            <span className={whoClassName}>{s.who}</span>:
          </span>{" "}
          <span style={{ ...part(i, 120), display: "inline" }} className={howClassName}>
            {s.how}.
          </span>
        </p>
      ))}
    </div>
  );
}
