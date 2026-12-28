"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { WhatsAppIcon } from "@/components/brand/contact-icons";
import { COMPANY } from "@/lib/company";
import { useWarmUpHref } from "@/components/home/warm-up-cta";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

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
export function StoryDeck({
  labels,
  keys,
  next,
  finalHref,
  finalLabel,
  warmUpLabel = null,
  children,
}: {
  labels: string[];
  keys: string[];
  next: string[];
  /** The last step's main button (owner, 20 Dec 2026: The Side Project, not "See all prices"). */
  finalHref: string;
  finalLabel: string;
  /** The Warm-up's button label while it is on sale (owner, 21 Dec 2026); null = not on sale. For its audience
   *  (not signed in, or never paid) the last step's button leads to the Warm-up instead. */
  warmUpLabel?: string | null;
  children: ReactNode;
}) {
  const warmHref = useWarmUpHref(warmUpLabel != null);
  const slides = Children.toArray(children);
  const n = slides.length;
  const [i, setI] = useState(0);
  // Which way the step slides in (owner, 28 Dec 2026): Next from the right, Back from the left.
  const [dir, setDir] = useState<"next" | "prev">("next");
  const at = useRef(0);
  const root = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const go = useCallback(
    (to: number) => {
      const next = Math.max(0, Math.min(n - 1, to));
      if (next !== at.current) setDir(next > at.current ? "next" : "prev");
      at.current = next;
      setI(next);
      const el = root.current;
      if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
    },
    [n],
  );

  // While the deck is on screen the floating WhatsApp button sits above its bottom bar (owner, 20 Dec 2026: the
  // Next button belongs at the right edge). CSS reads data-bar via :has() in app/globals.css; a class on <html>
  // would be wiped by React's re-render of the root element.
  const [barOn, setBarOn] = useState(true);
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setBarOn(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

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
    <div ref={root} data-bar={barOn ? "on" : "off"} data-dir={dir} className="cf-deck scroll-mt-16" aria-roledescription="carousel" aria-label="How Coreframe helps">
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
                className="group flex w-full flex-col gap-2 pt-2 pb-1 text-left"
              >
                <span className="relative block h-1.5 overflow-hidden rounded-full bg-rule">
                  <span className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#38bdf8] via-[#4f46e5] to-[#d946ef] transition-[width] duration-500 ${j < i ? "w-full" : j === i ? "w-full" : "w-0"}`} />
                </span>
                {/* The step's name for screen readers on phones, where only the bar shows. */}
                <span className="sr-only sm:hidden">{j + 1} {l}</span>
                <span className={`hidden items-center gap-2 text-[13px] sm:flex ${j === i ? "font-medium text-ink" : "text-ink-3 group-hover:text-ink-2"}`}>
                  <span className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${j <= i ? "bg-ink text-white" : "border border-rule text-ink-3"}`}>{j + 1}</span>
                  {l}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <p className="mt-1.5 text-[12.5px] font-medium text-ink-2 sm:hidden" aria-hidden>
          {i + 1} of {n} · {labels[i]}
        </p>
      </div>

      <div className="relative overflow-x-clip" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {/* Big side arrows on wide screens (owner, 20 Dec 2026: "the arrows are not visible"). */}
        <button
          type="button"
          onClick={() => go(i - 1)}
          disabled={i === 0}
          aria-label="Previous step"
          data-cf-cta={`story_side_back_${i + 1}`}
          className="absolute top-1/2 left-4 z-10 hidden h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full border border-rule bg-white text-ink shadow-[0_10px_30px_-12px_rgba(15,23,42,0.35)] transition hover:scale-105 hover:shadow-[0_14px_36px_-12px_rgba(15,23,42,0.45)] disabled:pointer-events-none disabled:opacity-0 xl:flex"
        >
          <ChevronLeft size={28} strokeWidth={2.2} />
        </button>
        <button
          type="button"
          onClick={() => go(i + 1)}
          disabled={i === n - 1}
          aria-label="Next step"
          data-cf-cta={`story_side_next_${i + 1}`}
          className="absolute top-1/2 right-4 z-10 hidden h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full bg-ink text-white shadow-[0_10px_30px_-12px_rgba(15,23,42,0.6)] transition hover:scale-105 disabled:pointer-events-none disabled:opacity-0 xl:flex"
        >
          <ChevronRight size={28} strokeWidth={2.2} />
        </button>
        {slides.map((s, j) => (
          <div
            key={keys[j]}
            data-cf-section={`story_${j + 1}_${keys[j]}`}
            hidden={j !== i}
            aria-roledescription="slide"
            aria-label={`${j + 1} of ${n}: ${labels[j]}`}
            className={`cf-story-slide min-h-[calc(100svh-170px)] flex-col justify-center md:min-h-[calc(100svh-150px)] ${j === i ? "flex" : "hidden"}`}
          >
            {s}
          </div>
        ))}
      </div>

      {/* Controls stay in reach on a tall step. */}
      <div className="sticky bottom-0 z-20 border-t border-rule bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/80">
        <div className="cfh-wrap flex min-h-[72px] items-center justify-between gap-3 py-2">
          <button
            type="button"
            onClick={() => go(i - 1)}
            disabled={i === 0}
            data-cf-cta={`story_back_${i + 1}`}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-rule bg-white px-4 text-[15px] font-medium text-ink transition hover:border-ink disabled:invisible"
          >
            <ArrowLeft size={18} strokeWidth={2.2} />
            Back
          </button>
          {/* Phones: WhatsApp lives in the bar, not floating over the step (owner, 20 Dec 2026). */}
          <a
            href={`${COMPANY.whatsapp}?text=${encodeURIComponent("Hi Coreframe, I want to ask about a GPU workstation.")}`}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat with Coreframe on WhatsApp"
            data-cf-cta={`story_whatsapp_${i + 1}`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#0d8040] text-white sm:hidden"
          >
            <WhatsAppIcon className="h-6 w-6" />
          </a>
          <span className="hidden text-[14px] font-medium tabular-nums text-ink-2 sm:inline" aria-live="polite">
            {i + 1} of {n}
          </span>
          {i < n - 1 ? (
            <button
              type="button"
              onClick={() => go(i + 1)}
              data-cf-cta={`story_next_${i + 1}`}
              className="cf-press inline-flex min-h-14 items-center gap-3 rounded-full bg-blue pr-2 pl-6 text-[16px] font-semibold whitespace-nowrap text-white shadow-[0_12px_28px_-10px_rgba(47,107,224,0.75)] ring-4 ring-blue/15 transition hover:bg-blue-ink sm:text-[17px]"
            >
              {/* Owner 21 Dec 2026: the Next button blended in; it is the page's main action, so accent blue and bigger. */}
              {next[i] ?? labels[i + 1]}
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-blue">
                <ArrowRight size={20} strokeWidth={2.6} />
              </span>
            </button>
          ) : (
            <a
              href={warmHref ?? finalHref}
              data-cf-cta={warmHref ? "story_warm_up_buy" : "story_pack_buy"}
              className="cf-press inline-flex min-h-14 items-center gap-3 rounded-full bg-[#fcd34d] pr-2 pl-6 text-[16px] font-semibold whitespace-nowrap text-ink shadow-[0_10px_24px_-12px_rgba(15,23,42,0.5)] transition hover:brightness-95 sm:text-[17px]"
            >
              {warmHref && warmUpLabel ? warmUpLabel : finalLabel}
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-ink text-[#fcd34d]">
                <ArrowRight size={20} strokeWidth={2.6} />
              </span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
