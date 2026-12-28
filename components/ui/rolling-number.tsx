"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Number counter (owner, 28 Dec 2026: "13 animations" reel, no. 3).
 *
 * `text` is the real, final value ("≈ 2 h 14 min", "1,204"). The server HTML
 * and the first client pass print it as plain text, so search, AI answers and
 * readers without JS get the true number. After hydration every digit becomes
 * a small wheel (.cf-roll, app/motion.css): when `text` changes the digits
 * roll to the new value, and with `rollIn` they roll up from 0 the first time
 * the number scrolls into view. Values are never changed, only drawn.
 *
 * The real digit stays in the flow (invisible) under its wheel, so width and
 * baseline match the plain text exactly: no layout shift. Use tabular-nums on
 * the parent so a 1 and an 8 are the same width. Reduced motion: no roll.
 */
export function RollingNumber({ text, rollIn = false, className }: { text: string; rollIn?: boolean; className?: string }) {
  const [live, setLive] = useState(false);
  const [shown, setShown] = useState(!rollIn);
  const el = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    setLive(true);
    if (!rollIn) return;
    const node = el.current;
    if (!node || typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    // One frame at zero first, so the wheels have somewhere to roll from.
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        raf = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      },
      { threshold: 0.6 },
    );
    io.observe(node);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [rollIn]);

  if (!live) {
    return (
      <span ref={el} className={className}>
        {text}
      </span>
    );
  }

  const chars = text.split("");
  let digitIndex = 0;
  return (
    <span ref={el} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {chars.map((ch, i) => {
          // Keyed from the right, so a wheel keeps its place when the number grows a digit.
          const key = chars.length - i;
          if (ch < "0" || ch > "9") return <span key={`c${key}`}>{ch}</span>;
          const n = digitIndex++;
          return (
            <span
              key={`d${key}`}
              className="cf-roll"
              data-d={ch}
              style={{ "--d": shown ? Number(ch) : 0, "--i": rollIn ? n : 0 } as React.CSSProperties}
            />
          );
        })}
      </span>
    </span>
  );
}
