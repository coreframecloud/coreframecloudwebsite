"use client";

/**
 * The rotating "We help (who) get (result) without (pain)" hero (owner, 17 Dec 2026).
 *
 * Every statement sits in the same grid cell, so the block is as tall as the
 * longest one and nothing below it jumps. Only the active statement is
 * visible; its three parts slide up one after another. The visible block is
 * aria-hidden: screen readers and search engines read the one steady H1 the
 * band renders instead of six sentences.
 *
 * Sound: the site's own engine (lib/ui-sound.ts, "flip"). Browsers refuse
 * sound before the visitor's first tap, click or key, so a visitor hears it
 * only after touching the page. The button here and the footer switch are
 * the same setting. Nothing moves for visitors who ask for reduced motion, and the
 * rotation pauses while the hero is off screen, the tab is hidden, or the
 * pointer is over it.
 */

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { playSound, setSoundEnabled, soundEnabled } from "@/lib/ui-sound";
import { PREF_EVENT } from "@/components/ui-sounds";

type Statement = { who: string; result: string; pain: string };

// No prices (one sentence for every currency) and no render-time claims.
export const HERO_STATEMENTS: Statement[] = [
  { who: "architects", result: "show clients their changes in the meeting", pain: "buying a new workstation" },
  { who: "graphic designers", result: "open their heaviest files on any laptop", pain: "a hardware upgrade" },
  { who: "animators", result: "render the whole shot on an RTX 5080", pain: "tying up their own machine" },
  { who: "VFX artists", result: "run big simulations and renders", pain: "a studio-sized hardware budget" },
  { who: "video editors", result: "cut 4K timelines smoothly", pain: "waiting on proxies" },
  { who: "game developers", result: "build and play-test in Unreal Engine", pain: "a gaming PC on every desk" },
];

const HOLD_MS = 2800;

function subscribePref(cb: () => void) {
  window.addEventListener(PREF_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(PREF_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

const subscribeNever = () => () => {};

export function HeroRotator() {
  const [active, setActive] = useState(0);
  // Motion only after hydration and never under reduced motion; read from the
  // browser, not set from an effect (23 Dec 2026, the lint rule on main).
  const hydrated = useSyncExternalStore(subscribeNever, () => true, () => false);
  const reduced = usePrefersReducedMotion();
  const moving = hydrated && !reduced;
  const root = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const visible = useRef(true);
  const soundOn = useSyncExternalStore(subscribePref, soundEnabled, () => true);
  const muted = !soundOn;
  const toggle = () => {
    setSoundEnabled(muted);
    window.dispatchEvent(new Event(PREF_EVENT));
  };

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
      setActive((i) => (i + 1) % HERO_STATEMENTS.length);
      playSound("flip");
    }, HOLD_MS);
    return () => {
      window.clearInterval(id);
      io?.disconnect();
    };
  }, []);

  const part = (i: number, delay: number): React.CSSProperties => {
    const on = i === active;
    return {
      display: "inline",
      opacity: on ? 1 : 0,
      transform: on ? "translateY(0)" : "translateY(0.35em)",
      transition: moving
        ? `opacity 380ms cubic-bezier(.2,.7,.2,1) ${on ? delay : 0}ms, transform 420ms cubic-bezier(.2,.7,.2,1) ${on ? delay : 0}ms`
        : "none",
    };
  };

  return (
    <div className="relative">
      <div
        ref={root}
        aria-hidden="true"
        className="grid"
        onMouseEnter={() => (paused.current = true)}
        onMouseLeave={() => (paused.current = false)}
      >
        {HERO_STATEMENTS.map((s, i) => (
          <p
            key={s.who}
            className="mx-auto max-w-[54rem] font-heading text-[26px] leading-[1.15] font-medium tracking-[-0.02em] text-ink text-balance sm:text-[40px] lg:text-[46px]"
            style={{ gridArea: "1 / 1", visibility: i === active ? "visible" : "hidden" }}
          >
            We help{" "}
            <span style={part(i, 0)} className="inline-block">
              <span className="cf-hl-marker">{s.who}</span>
            </span>{" "}
            <span style={part(i, 90)}>{s.result},</span>{" "}
            <span style={part(i, 180)} className="text-ink-2">
              without {s.pain}.
            </span>
          </p>
        ))}
      </div>
      {moving ? (
        <button
          type="button"
          onClick={toggle}
          data-sound="off"
          aria-label={muted ? "Turn the headline sound on" : "Turn the headline sound off"}
          className="mx-auto mt-3 flex min-h-11 items-center gap-1.5 px-3 text-[13px] text-ink-2 transition hover:text-ink"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9H4z" strokeLinejoin="round" />
            {muted ? <path d="M17 9l5 6M22 9l-5 6" strokeLinecap="round" /> : <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" strokeLinecap="round" />}
          </svg>
          {muted ? "Sound off" : "Sound on"}
        </button>
      ) : null}
    </div>
  );
}
