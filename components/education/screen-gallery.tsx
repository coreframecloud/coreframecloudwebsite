"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { track } from "@/lib/web-events";
import { useExit } from "@/lib/use-exit";

/**
 * "A peek inside" on /education (owner, 1 Dec 2026): real Coreframe Cloud Connect
 * screens, rendered from the app's own demo mode (control-plane
 * apps/desktop-client, main) with demo data only — "Demo College of Design",
 * addresses on democollege.example. Coreframe branding only, no white-label.
 *
 * Files: public/education/screens/<name>-sm.webp (1440x900, the 2x thumb) and
 * <name>.webp (2880x1800, the lightbox). Screens with money on them come in
 * -inr and -usd cuts (one currency per visitor); the student screens hide the
 * hourly price, since institutes are quoted per lab.
 *
 * Layout per group: the first screen large, the rest beside it. A click opens
 * a full-screen viewer (arrows, Esc, swipe-free: prev/next buttons).
 */

export type Shot = { name: string; label: string; alt: string };
export type ShotGroup = { id: string; title: string; line: string; shots: Shot[] };

const W = 1440;
const H = 900;

/** Grid per group size: 5 = lead 2x2 + four (lg: 4 columns); 3 = lead 2x2 + two stacked; 2 = halves. */
function gridClass(n: number): string {
  if (n === 5) return "sm:grid-cols-4";
  if (n === 3) return "sm:grid-cols-3";
  return "sm:grid-cols-2";
}

function cellClass(i: number, n: number): string {
  if (n === 5) return i === 0 ? "sm:col-span-4 lg:col-span-2 lg:row-span-2" : "sm:col-span-2 lg:col-span-1";
  if (n === 3) return i === 0 ? "sm:col-span-2 sm:row-span-2" : "";
  return "";
}

export function ScreenGallery({ groups }: { groups: ShotGroup[] }) {
  const all = groups.flatMap((g) => g.shots.map((s) => ({ ...s, group: g.title })));
  const [open, setOpen] = useState<number | null>(null);

  let k = 0;
  return (
    <div className="space-y-16 sm:space-y-20">
      {groups.map((g) => {
        const n = g.shots.length;
        return (
          <div key={g.id} id={g.id} className="scroll-mt-24">
            <div className="max-w-[760px]">
              <h3 className="font-heading text-[22px] leading-7 font-medium tracking-[-0.01em] text-ink sm:text-[24px]">{g.title}</h3>
              <p className="mt-1 text-[15px] leading-6 text-ink-2">{g.line}</p>
            </div>
            <ul className={`mt-5 grid grid-cols-1 gap-4 ${gridClass(n)} ${n === 5 ? "lg:grid-cols-4" : ""}`}>
              {g.shots.map((s, i) => {
                const idx = k++;
                const lead = i === 0 && n > 2;
                return (
                  <li key={s.name} className={cellClass(i, n)}>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(idx);
                        track("gallery_open", { shot: s.name });
                      }}
                      className="cf-shot group block w-full text-left"
                      aria-label={`Enlarge: ${s.label}`}
                    >
                      <span className="cf-shot-frame">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={`/education/screens/${s.name}-sm.webp`}
                          srcSet={`/education/screens/${s.name}-sm.webp 1440w, /education/screens/${s.name}.webp 2880w`}
                          sizes={lead ? "(min-width: 1024px) 780px, 100vw" : "(min-width: 1024px) 390px, (min-width: 640px) 50vw, 100vw"}
                          width={W}
                          height={H}
                          alt={s.alt}
                          loading="lazy"
                          decoding="async"
                          className="block h-auto w-full"
                        />
                      </span>
                      <span className="mt-2 flex items-center gap-2 text-[13.5px] leading-5 text-ink-2">
                        {n === 5 ? (
                          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-semibold text-white">{i + 1}</span>
                        ) : null}
                        {s.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
      {open !== null ? <Lightbox shots={all} index={open} onIndex={setOpen} onClose={() => setOpen(null)} /> : null}
    </div>
  );
}

function Lightbox({
  shots,
  index,
  onIndex,
  onClose: closeNow,
}: {
  shots: (Shot & { group: string })[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const { closing, requestClose: onClose } = useExit(closeNow);
  const s = shots[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  const go = useCallback((d: number) => onIndex((index + d + shots.length) % shots.length), [index, onIndex, shots.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const back = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      back?.focus?.();
    };
  }, [onClose, go]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${s.group}: ${s.label}`}
      data-closing={closing || undefined}
      className="cf-lightbox fixed inset-0 z-[1000] flex flex-col bg-[rgb(8_9_12/0.92)] backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex items-center justify-between gap-4 px-4 pt-3 pb-2 text-white sm:px-6">
        <p className="min-w-0 truncate text-[14px] leading-5">
          <span className="text-white/60">{s.group} · </span>
          {s.label}
          <span className="ml-2 text-white/45 tabular-nums">
            {index + 1}/{shots.length}
          </span>
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="cf-lb-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-[24px] leading-none text-white"
          aria-label="Close"
        >
          ×
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 pb-4 sm:px-16" onClick={(e) => e.target === e.currentTarget && onClose()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={s.name}
          src={`/education/screens/${s.name}.webp`}
          width={2880}
          height={1800}
          alt={s.alt}
          className="cf-lb-img max-h-full w-auto max-w-full rounded-[12px] object-contain shadow-[0_30px_80px_-30px_rgb(0_0_0/0.8)]"
        />
        <button
          type="button"
          onClick={() => go(-1)}
          className="cf-lb-btn absolute top-1/2 left-2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white sm:left-4"
          aria-label="Previous screen"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          className="cf-lb-btn absolute top-1/2 right-2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white sm:right-4"
          aria-label="Next screen"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
    </div>,
    document.body,
  );
}
