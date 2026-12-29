"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { useWarmUpState } from "@/components/home/warm-up-cta";
import { WARM_UP_BUY_PATH, WARM_UP_SIGNUP_HREF } from "@/lib/starter-offer";

/**
 * The Warm-up buy bar pinned to the bottom of /warm-up on phones and tablets (owner, 29 Dec 2026: "the buy
 * bar has to be pinned down in the same screen, so they are ready to buy after seeing" the video, and it
 * must not run into the edges of the phone). A floating card inset from both edges and above the home
 * indicator. It shows whenever neither page button (#cf-hero-cta, #cf-end-cta) is on screen, so one
 * button is always in view and two never show together; body[data-cf-sticky] lifts the WhatsApp bubble.
 */
export function WarmUpBar({ price, detail }: { price: string; detail: string }) {
  const state = useWarmUpState(true);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const els = ["cf-hero-cta", "cf-end-cta"].map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length || !("IntersectionObserver" in window)) return;
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target, e.intersectionRatio >= 0.6);
        setShow(![...seen.values()].some(Boolean));
      },
      { threshold: [0, 0.6, 1] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  const visible = show && state !== "not_eligible";
  useEffect(() => {
    if (visible) document.body.dataset.cfSticky = "1";
    else delete document.body.dataset.cfSticky;
    return () => {
      delete document.body.dataset.cfSticky;
    };
  }, [visible]);
  const href = state === "buy" ? WARM_UP_BUY_PATH : WARM_UP_SIGNUP_HREF;
  return (
    <div
      aria-hidden={!visible}
      className={`cf-consent-lift fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 transition-[transform,opacity] duration-300 lg:hidden ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[130%] opacity-0"
      }`}
    >
      <div className="mx-auto flex max-w-[560px] items-center gap-3 rounded-[22px] bg-ink ring-1 ring-white/15 py-2.5 pr-2.5 pl-5 text-white shadow-[0_18px_40px_-12px_rgba(15,23,42,0.55)]">
        <p className="min-w-0 flex-1 leading-tight">
          <span className="block text-[19px] font-bold tabular-nums">{price}</span>
          <span className="block truncate text-[12.5px] text-white/70">{detail}</span>
        </p>
        <TrackedLink
          href={href}
          tabIndex={visible ? 0 : -1}
          event="offering_cta_click"
          params={{ offering: "starter_offer", label: "start_warm_up", location: "warm_up_bar" }}
          className="cf-press inline-flex min-h-12 shrink-0 items-center gap-2.5 rounded-full bg-[#fcd34d] pr-1.5 pl-5 text-[15px] font-semibold whitespace-nowrap text-ink"
        >
          Try your own file
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-ink text-[#fcd34d]">
            <ArrowRight size={18} strokeWidth={2.4} />
          </span>
        </TrackedLink>
      </div>
    </div>
  );
}
