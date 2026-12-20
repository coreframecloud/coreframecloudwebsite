"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * The home page as full-screen steps (owner, 20 Dec 2026: "make it as a
 * carousel, so that they keep moving and we know where people are dropping").
 *
 * Every step is in the server HTML (search engines and screen readers get the
 * whole story); only the current one is shown. Each step's wrapper carries
 * data-cf-section="story_<n>_<name>", so the site's existing web-events
 * observer logs one section_seen per step the visitor actually reaches, and the
 * Next / Back buttons carry data-cf-cta, so every press is a cta_click. Read the
 * drop-off as: section_seen story_1 -> story_2 -> ... story_5, per day.
 *
 * Next, Back, arrow keys and a horizontal swipe move between steps. "Skip to
 * prices" jumps to the builder below the deck.
 */
export function StoryDeck({ labels, keys, next, children }: { labels: string[]; keys: string[]; next: string[]; children: ReactNode }) {
  const slides = Children.toArray(children);
  const n = slides.length;
  const [i, setI] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const go = useCallback(
    (to: number) => {
      const next = Math.max(0, Math.min(n - 1, to));
      setI(next);
      const el = root.current;
      if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
    },
    [n],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const el = root.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      if (e.key === "ArrowRight") go(i + 1);
      if (e.key === "ArrowLeft") go(i - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [i, go]);

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const s = touch.current;
    touch.current = null;
    if (!s) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x;
    const dy = t.clientY - s.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? i + 1 : i - 1);
  };

  return (
    <div ref={root} className="scroll-mt-16" aria-roledescription="carousel" aria-label="How Coreframe helps">
      {/* Progress: one segment per step, labelled. */}
      <div className="cfh-wrap pt-4">
        <ol className="flex gap-1.5" aria-label="Steps">
          {labels.map((l, j) => (
            <li key={l} className="flex-1">
              <button
                type="button"
                onClick={() => go(j)}
                aria-current={j === i ? "step" : undefined}
                data-cf-cta={`story_dot_${j + 1}`}
                className="group block w-full pt-2 pb-1 text-left"
              >
                <span className={`block h-1 rounded-full transition-colors duration-300 ${j <= i ? "bg-ink" : "bg-rule"}`} />
                <span className={`mt-1.5 hidden text-[12px] sm:block ${j === i ? "text-ink" : "text-ink-3"}`}>{l}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {slides.map((s, j) => (
          <div
            key={keys[j]}
            data-cf-section={`story_${j + 1}_${keys[j]}`}
            hidden={j !== i}
            aria-roledescription="slide"
            aria-label={`${j + 1} of ${n}: ${labels[j]}`}
            className={`cf-story-slide min-h-[calc(100svh-150px)] flex-col justify-center ${j === i ? "flex" : "hidden"}`}
          >
            {s}
          </div>
        ))}
      </div>

      {/* Controls stay in reach on a tall step. */}
      <div className="sticky bottom-0 z-20 border-t border-rule bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/80">
        <div className="cfh-wrap flex min-h-16 items-center justify-between gap-3 py-2 pr-[84px] lg:pr-6">
          <button
            type="button"
            onClick={() => go(i - 1)}
            disabled={i === 0}
            data-cf-cta={`story_back_${i + 1}`}
            className="inline-flex min-h-11 items-center px-2 text-[15px] font-medium text-ink-2 transition hover:text-ink disabled:invisible"
          >
            &larr;&nbsp;Back
          </button>
          <span className="hidden text-[13px] text-ink-3 sm:inline" aria-live="polite">
            {i + 1} of {n}
          </span>
          {i < n - 1 ? (
            <button
              type="button"
              onClick={() => go(i + 1)}
              data-cf-cta={`story_next_${i + 1}`}
              className="cfh-pill-dark inline-flex min-h-11 items-center whitespace-nowrap px-5 text-[14px]"
            >
              {next[i] ?? labels[i + 1]}&nbsp;&rarr;
            </button>
          ) : (
            <a href="#build" data-cf-cta="story_to_prices" className="inline-flex min-h-11 items-center px-2 text-[15px] font-medium text-ink underline decoration-rule underline-offset-4 hover:decoration-ink">
              See all prices&nbsp;&darr;
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
