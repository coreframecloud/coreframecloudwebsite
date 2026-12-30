"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { track } from "@/lib/web-events";
import type { Currency } from "@/lib/money";
import { useExit } from "@/lib/use-exit";

/**
 * The two explainer videos (owner, 30 Nov 2026, after the funnel review in
 * plans/ "The Pit"): "How it works" (32 s) and the setup FAQ (64 s). Both are
 * vertical 9:16 reels, re-encoded for the web at 1080x1920 (originals in the
 * owner's Downloads, untouched).
 *
 * ONE CURRENCY PER VISITOR: the how-it-works reel shows ₹ prices, so the
 * dollar pages play a cut without them (two price scenes removed, the A4000
 * card's ₹99 filled in, the end card held before "GST included"; 27 s).
 * The FAQ reel quotes no price and plays everywhere.
 *
 * Two looks:
 *   frame   — the reel itself in a phone-shaped frame. Muted autoplay once
 *             it scrolls into view (never before: no bytes until then), a
 *             button for sound.
 *   compact — one row (thumbnail + label) that opens the reel full screen.
 *             For places where a 9:16 frame would push the page's one job
 *             (the button, the form) below the fold on a phone.
 *
 * Events (web_events): video_play {video, where}, video_sound, video_done.
 */

/** Hosted on R2 (media.coreframecloud.com), not in public/, to keep each Vercel deploy small (6 Dec 2026). New file = new folder (v2), the objects are cached as immutable. */
const MEDIA = "https://media.coreframecloud.com/site/video/v1";
/** 24 Dec 2026: Bala's first-session walkthrough (owner approved). Not re-encoded (full-quality rule), only faststart. */
const MEDIA_V2 = "https://media.coreframecloud.com/site/video/v2";

export type ExplainerId = "how" | "faq" | "first";

const VIDEOS: Record<ExplainerId, { label: string; length: string; poster: string; src: (c: Currency) => string; aria: string }> = {
  how: {
    label: "How Coreframe works",
    length: "30 sec",
    poster: `${MEDIA}/how-it-works-poster.webp`,
    src: (c) => (c === "USD" ? `${MEDIA}/how-it-works-usd.mp4` : `${MEDIA}/how-it-works-inr.mp4`),
    aria: "How Coreframe works: a full Windows workstation in the cloud, your tools streamed to your laptop, your files kept, ready in four clicks.",
  },
  faq: {
    label: "Setup in 6 steps + quick answers",
    length: "1 min",
    poster: `${MEDIA}/faq-poster-hd.webp`,
    src: () => `${MEDIA}/setup-faq-hd.mp4`,
    aria: "Setting up Coreframe in six steps: create your account, confirm your mobile, add credit, install Coreframe Cloud Connect, press Connect, save to drive N. Then quick answers: not a render farm, what is installed, keeping your apps with a disk, privacy, internet speed.",
  },
  first: {
    label: "Your first session, start to finish",
    length: "75 sec",
    poster: `${MEDIA_V2}/first-session-poster.webp`,
    src: () => `${MEDIA_V2}/first-session.mp4`,
    aria: "Your first Coreframe session, start to finish: sign in to Coreframe Connect, pick a GPU and a disk, check your hours, upload your files first, launch at up to 4K, work on a machine with your software already installed, save to the project drive, and what happens when you close.",
  },
};

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M11 5 6 9H3v6h3l5 4V5z" />
      {on ? <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /> : <path d="m16 9 5 6M21 9l-5 6" />}
    </svg>
  );
}

function PlayIcon({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden>
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z" />
    </svg>
  );
}

const PHONE_FIT =
  "max-sm:max-w-none max-sm:w-[min(calc(100vw-16px),calc((100dvh-120px)*0.5625))] max-sm:ml-[calc(50%-min(calc(50vw-8px),calc((100dvh-120px)*0.28125)))]";
// Margin, not a transform: a transform would trap the fixed full-screen player inside the frame.

/** The reel in a phone-shaped frame. */
export function ExplainerVideo({
  video,
  currency = "INR",
  where,
  className = "",
  autoPlay = true,
  preload = "none",
  caption,
  widthClass = "max-w-[300px]",
  fitPhone = false,
}: {
  video: ExplainerId;
  currency?: Currency;
  where: string;
  className?: string;
  /** Muted autoplay when in view. False: poster + play button. */
  autoPlay?: boolean;
  /** "metadata" where the reel sits next to a payment step (1 Dec 2026). */
  preload?: "none" | "metadata";
  /** Replaces the default "label · length" caption. */
  caption?: string;
  /** The frame's width cap. The home page shows it larger so the reel's own
   *  on-screen text is readable (owner, 1 Dec 2026). */
  widthClass?: string;
  /** Phones: as wide as the screen allows (8 px from each edge) but never taller than the screen,
   *  centred on the page even past its padding (owner, 30 Dec 2026: "adjustable to the screen"). */
  fitPhone?: boolean;
}) {
  const v = VIDEOS[video];
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [started, setStarted] = useState(false);
  const [full, setFull] = useState(false);
  // Reduced motion: never starts by itself, so it shows the play button.
  const [still, setStill] = useState(false);
  const sent = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !autoPlay) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof IntersectionObserver === "undefined") {
      setStill(true); // eslint-disable-line react-hooks/set-state-in-effect -- read once from the browser
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.play().then(() => setStarted(true)).catch(() => {});
        } else if (!el.paused) el.pause();
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [autoPlay]);

  // The walkthrough carries on across the sign-up pages (owner, 30 Dec 2026: "keep playing as they go
  // through the full sign-up"): where it got to is kept for this tab and picked up by the next player.
  const RESUME_KEY = `cf-video-at-${video}`;
  const onTime = () => {
    const el = ref.current;
    if (!el || video !== "first") return;
    try { sessionStorage.setItem(RESUME_KEY, String(el.currentTime)); } catch { /* private mode */ }
  };
  const onMeta = () => {
    const el = ref.current;
    if (!el || video !== "first") return;
    try {
      const t = Number(sessionStorage.getItem(RESUME_KEY) || 0);
      if (t > 0 && Number.isFinite(el.duration) && t < el.duration - 1) el.currentTime = t;
    } catch { /* private mode */ }
  };

  const onPlay = () => {
    setStarted(true);
    if (!sent.current) {
      sent.current = true;
      track("video_play", { video, where });
    }
  };

  const toggleSound = () => {
    const el = ref.current;
    if (!el) return;
    const next = !muted;
    el.muted = next;
    setMuted(next);
    if (!next) {
      // Sound on from the start, like a person pressing play on a reel.
      if (el.paused) el.play().catch(() => {});
      track("video_sound", { video, where });
    }
  };

  const start = () => {
    const el = ref.current;
    if (!el) return;
    el.muted = false;
    setMuted(false);
    el.play().catch(() => {});
  };

  return (
    <figure className={`relative mx-auto w-full ${widthClass} ${fitPhone ? PHONE_FIT : ""} ${className}`}>
      <div className="relative overflow-hidden rounded-[22px] bg-night shadow-[0_24px_60px_-28px_rgba(16,17,19,0.6)] ring-1 ring-black/10">
        <video
          ref={ref}
          className={`block aspect-[9/16] w-full bg-night object-cover ${autoPlay ? "cursor-zoom-in" : ""}`}
          src={v.src(currency)}
          poster={v.poster}
          muted={muted}
          playsInline
          loop={autoPlay}
          preload={preload}
          controls={started && !autoPlay}
          onPlay={onPlay}
          onTimeUpdate={onTime}
          /* The inline player is small; full screen is where it reads clearly (owner, 30 Dec 2026),
             so a click on the playing reel opens it there, from the same point, with sound. */
          onClick={
            autoPlay
              ? () => {
                  ref.current?.pause();
                  setFull(true);
                }
              : undefined
          }
          onLoadedMetadata={onMeta}
          onEnded={() => track("video_done", { video, where })}
          aria-label={v.aria}
        />
        {!started && (!autoPlay || still) ? (
          <button
            type="button"
            onClick={start}
            className="absolute inset-0 flex items-center justify-center bg-black/25 text-white"
            aria-label={`Play: ${v.label}, ${v.length}`}
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 pl-1 text-night shadow-lg">
              <PlayIcon size={26} />
            </span>
          </button>
        ) : null}
        {/* Expand: one tap to a full-screen player above everything
            (owner, 1 Dec 2026: no separate "full screen" button). */}
        <button
          type="button"
          onClick={() => {
            ref.current?.pause();
            setFull(true);
          }}
          className="absolute top-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition hover:bg-black/70"
          aria-label={`Watch full screen: ${v.label}`}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          </svg>
        </button>
        {autoPlay ? (
          <button
            type="button"
            onClick={toggleSound}
            className="absolute right-3 bottom-3 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-black/60 px-3.5 text-[13px] font-medium text-white backdrop-blur-sm"
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
          >
            <SoundIcon on={!muted} />
            {muted ? "Sound" : null}
          </button>
        ) : null}
      </div>
      <figcaption className="mt-2 text-center text-[13px] text-ink-3">
        {caption ?? `${v.label} · ${v.length}`}
        {autoPlay ? <span className="hidden lg:inline"> · Click to watch full screen, it&rsquo;s sharper</span> : null}
      </figcaption>
      {full ? (
        <VideoModal
          video={video}
          currency={currency}
          where={`${where}_fullscreen`}
          onClose={() => {
            setFull(false);
            onMeta(); // pick up where the full-screen player stopped
            if (autoPlay) ref.current?.play().catch(() => {});
          }}
        />
      ) : null}
    </figure>
  );
}

/** One row that opens the reel full screen, with sound. */
export function ExplainerVideoButton({
  video,
  currency = "INR",
  where,
  label,
  tone = "light",
  className = "",
}: {
  video: ExplainerId;
  currency?: Currency;
  where: string;
  label?: string;
  /** "dark" on a dark band (the home hero). */
  tone?: "light" | "dark";
  className?: string;
}) {
  const v = VIDEOS[video];
  const [open, setOpen] = useState(false);


  const dark = tone === "dark";
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        data-cf-cta={`video_${video}`}
        className={`group flex min-h-14 w-full items-center gap-3 rounded-[16px] border p-2 pr-4 text-left transition ${
          dark ? "border-white/20 bg-white/10 text-white hover:bg-white/15" : "border-rule bg-paper text-ink hover:bg-paper-2"
        } ${className}`}
      >
        <span className="relative h-[72px] w-[41px] shrink-0 overflow-hidden rounded-[9px] bg-night">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={v.poster} alt="" width={41} height={72} className="h-full w-full object-cover" loading="lazy" />
          <span className="absolute inset-0 flex items-center justify-center bg-black/30 pl-0.5 text-white">
            <PlayIcon size={16} />
          </span>
        </span>
        <span className="min-w-0">
          <span className="block text-[15px] leading-5 font-semibold">{label ?? v.label}</span>
          <span className={`block text-[13px] leading-5 ${dark ? "text-white/75" : "text-ink-3"}`}>Watch · {v.length}</span>
        </span>
      </button>

      {open ? <VideoModal video={video} currency={currency} where={where} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

/**
 * The full-screen player, portalled to <body> so no sticky or transformed
 * ancestor (the builder's reel column, the receipt) can sit on top of it or
 * stay clickable behind it (owner, 1 Dec 2026).
 */
function VideoModal({
  video,
  currency,
  where,
  onClose: closeNow,
}: {
  video: ExplainerId;
  currency: Currency;
  where: string;
  onClose: () => void;
}) {
  const { closing, requestClose: onClose } = useExit(closeNow);
  const v = VIDEOS[video];
  const ref = useRef<HTMLVideoElement>(null);
  const sent = useRef(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.play().catch(() => {});
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={v.label}
      data-closing={closing || undefined}
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/90 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative aspect-[9/16] h-full max-h-[min(100dvh-32px,900px)] max-w-full">
        <video
          ref={ref}
          className="h-full w-full rounded-[18px] bg-night object-contain"
          src={v.src(currency)}
          poster={v.poster}
          playsInline
          controls
          autoPlay
          onPlay={() => {
            if (!sent.current) {
              sent.current = true;
              track("video_play", { video, where });
            }
          }}
          onLoadedMetadata={(e) => {
            // Opened from the inline reel: carry on from the same point, not from the start.
            if (video !== "first") return;
            const el = e.currentTarget;
            try {
              const t = Number(sessionStorage.getItem(`cf-video-at-${video}`) || 0);
              if (t > 0 && Number.isFinite(el.duration) && t < el.duration - 1) el.currentTime = t;
            } catch { /* private mode */ }
          }}
          onTimeUpdate={(e) => {
            if (video !== "first") return;
            try { sessionStorage.setItem(`cf-video-at-${video}`, String(e.currentTarget.currentTime)); } catch { /* private mode */ }
          }}
          onEnded={() => track("video_done", { video, where })}
          aria-label={v.aria}
        />
        <button
          type="button"
          onClick={onClose}
          className="absolute top-2 right-2 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-[22px] leading-none text-white"
          aria-label="Close video"
        >
          ×
        </button>
      </div>
    </div>,
    document.body,
  );
}
