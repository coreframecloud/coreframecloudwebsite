"use client";

/**
 * "Build your workstation" (offer ladder, owner approved 1 Dec 2026): pick a
 * GPU, the hours, and optionally My disk; a receipt totals it as you go and
 * one yellow button pays it.
 *
 * Compact since 1 Dec 2026 (owner: "they should be able to pay within the
 * same page, not by scrolling"): one card of three rows on the left and the
 * receipt on the right, so the whole order and the Pay button fit in the
 * first 1440x900 viewport under a short header. On phones a bar pinned to the
 * bottom carries the live total and Pay whenever the receipt's own Pay is off
 * screen (`stickyBar`).
 *
 * Used on /pricing (visitors: Pay is the sign-up CTA, lib/gpu-start.ts
 * startGpu, then the payment step pre-filled), in the home page's sheet, and
 * in My Activity (`onPay` opens the existing top-up dialog).
 *
 * Every number comes in through props from the rate card, the wallet status
 * or /me/persistent-workstation; nothing here is a typed price. With no disk
 * offer the disk row is not drawn. The disk switch starts OFF (never a
 * pre-ticked paid add-on).
 *
 * Bonus rules (API, topup_bonus): the first-top-up bonus and the bulk bonus
 * never stack; on a second top-up the larger of the second-top-up bonus and
 * the bulk bonus applies. The first and second top-up bonuses are GPU-only.
 */

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { Currency } from "@/lib/money";
import { formatMoney } from "@/lib/money";
import { startGpu } from "@/lib/gpu-start";
import { pickBuilderGpu, useBuilderGpu } from "@/lib/builder-gpu";
import { ExplainerVideo, ExplainerVideoButton } from "@/components/video/explainer-video";
import {
  ordinal,
  roundMoney,
  tierPercent,
  type BuilderGpu,
  type DiskOffer,
  type IntroBonus,
  type SecondTopup,
  type Tier,
} from "@/lib/offer-ladder";
import { chipClass } from "@/lib/ui-states";
import { StepTick } from "@/components/ui/step-tick";
import { useExit } from "@/lib/use-exit";

export type BuilderResult = { amount: number; gpuSlug: string; hours: number; diskGb: number | null };

const PRESETS = [5, 10, 25, 50, 100];
const MAX_HOURS = 150;

function Tick({ done }: { done: boolean }) {
  return <StepTick done={done} />;
}

const noSubscribeEarly = () => () => {};
/** True in the browser, false while server-rendering. */
function useIsClient(): boolean {
  return useSyncExternalStore(noSubscribeEarly, () => true, () => false);
}

/** Today in the browser (renewal dates); null while server-rendering. */
const noSubscribe = () => () => {};
function useToday(): string | null {
  return useSyncExternalStore(noSubscribe, () => new Date().toDateString(), () => null);
}

/** The total, counted up or down to its new value (instant under reduced motion). */
function useRolling(target: number): number {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const step = (now: number) => {
      const t = reduce ? 1 : Math.min(1, (now - start) / 450);
      const e = 1 - Math.pow(1 - t, 3);
      const v = a + (target - a) * e;
      from.current = v;
      setShown(t >= 1 ? target : v);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

export function WorkstationBuilder({
  currency,
  gpus,
  disk,
  intro,
  second,
  tiers,
  minTopup,
  maxTopup,
  where,
  onPay,
  payWord = "Pay",
  headingId = "build-title",
  heading = "Build your workstation",
  lead = "Pick a GPU, choose your hours, and keep your own Windows if you like. The total updates as you go.",
  stickyBar = "none",
  stickyFrom = "top",
  reel = null,
  preferGpu = null,
  initialGpu = null,
}: {
  currency: Currency;
  gpus: BuilderGpu[];
  /** My disk in this currency; null hides the disk row. Options carry a first-month price only where it applies. */
  disk: DiskOffer | null;
  /** The first-top-up bonus, only when this top-up would be the account's first. */
  intro: IntroBonus | null;
  /** The second-top-up bonus, only while it is open for this account. */
  second: SecondTopup | null;
  tiers: Tier[];
  minTopup: number | null;
  maxTopup: number | null;
  /** Visitor mode: where the click came from; Pay goes to sign-up, then payment. */
  where?: string;
  /** Signed-in mode: what Pay does. */
  onPay?: (r: BuilderResult) => void;
  payWord?: string;
  headingId?: string;
  /** null: no heading (the page or sheet has its own). */
  heading?: string | null;
  lead?: string | null;
  /** Phones: "fixed" pins total + Pay to the window, "sticky" to the bottom of a scrolling sheet. */
  stickyBar?: "fixed" | "sticky" | "none";
  /**
   * When the phone bar may first appear. "top": whenever Pay is off screen
   * (pages that open on the builder). "reached": only once the builder has
   * scrolled into view, for a page where it sits further down (the home page),
   * so a visitor is not shown a total before they have seen the order.
   */
  stickyFrom?: "top" | "reached";
  /**
   * Bala's 64-second workflow reel (owner, 1 Dec 2026) beside the builder
   * wherever someone pays: a 9:16 pane on the left from 1280 px (muted
   * autoplay in view, a sound button, preload metadata, poster frame), and a
   * compact "Watch how it works" tile that opens it on smaller screens, so a
   * phone never autoplays a minute of video above the builder.
   */
  /** large: the 400 px reel of the home page, for a page whose container widens to 1400 px at 2xl (/pricing). */
  reel?: { where: string; large?: boolean } | null;
  /** The default GPU while the disk offer is still loading (My Activity). */
  preferGpu?: string | null;
  /** The card selected first, before the disk GPU (a software page's recommended card). */
  initialGpu?: string | null;
}) {
  const cur = currency;
  const m = (v: number) => formatMoney(v, cur);
  // The disk offer names its GPU; with no GPU named there is no disk row (never the
  // first card in the list, which would put My disk on the A4000).
  const diskGpu = disk?.gpuSlug ? gpus.find((g) => g.slug === disk.gpuSlug) ?? null : null;
  const defaultGpu = (initialGpu && gpus.some((g) => g.slug === initialGpu) ? initialGpu : null) ?? diskGpu?.slug ?? (preferGpu && gpus.some((g) => g.slug === preferGpu) ? preferGpu : null) ?? gpus[0]?.slug ?? "";
  // Until the customer picks one (here or with a GPU row's Choose), the
  // default follows the disk offer, which may arrive after the first render.
  const picked = useBuilderGpu();
  const gpuSlug = picked && gpus.some((g) => g.slug === picked) ? picked : defaultGpu;
  const [hours, setHours] = useState(10);
  const [hoursTouched, setHoursTouched] = useState(false);
  // On by default (owner, 1 Dec 2026): My disk is part of the order unless the
  // customer switches it off; it shows as its own priced line in the receipt.
  const [diskOn, setDiskOn] = useState(true);
  const [diskGb, setDiskGb] = useState<number | null>(null);
  // One reminder per visit when someone pays on the RTX 5080 without My disk
  // (owner, 1 Dec 2026). Neutral wording and an equal "no" (India's 2023
  // dark-pattern guidelines: no pre-ticked paid add-ons, no confirm-shaming).
  const [askDisk, setAskDisk] = useState(false);
  const { closing: askClosing, requestClose: closeAsk } = useExit(() => setAskDisk(false));
  const askedDisk = useRef(false);
  const today = useToday();
  const isClient = useIsClient();
  const payRef = useRef<HTMLButtonElement>(null);
  const [payInView, setPayInView] = useState(true);

  const gpu = gpus.find((g) => g.slug === gpuSlug) ?? gpus[0];
  const diskHere = Boolean(disk && diskGpu && gpu && gpu.slug === diskGpu.slug);
  const diskOpt = disk?.options.find((o) => o.sizeGb === diskGb) ?? disk?.options[0] ?? null;
  const diskActive = diskOn && diskHere && diskOpt != null;
  const pctOff = (o: { price: number; firstMonth: number | null }) =>
    disk?.firstMonthPercent ?? (o.firstMonth != null ? Math.round((1 - o.firstMonth / o.price) * 100) : 0);

  const r = useMemo(() => {
    const rate = gpu?.rate ?? 0;
    const hoursCost = roundMoney(rate * hours, cur);
    const diskCost = diskActive && diskOpt ? diskOpt.firstMonth ?? diskOpt.price : 0;
    const subtotal = roundMoney(hoursCost + diskCost, cur);
    const pay = roundMoney(Math.max(subtotal, minTopup ?? 0), cur, true);
    const topUp = roundMoney(pay - subtotal, cur);
    const floorB = (v: number) => (cur === "USD" ? Math.round(v * 100) / 100 : Math.floor(v));
    const capped = (pct: number, cap: number | null) => floorB(Math.min((pay * pct) / 100, cap ?? Infinity));
    const tierPct = tierPercent(pay, tiers);
    const bulk = floorB((pay * tierPct) / 100);
    let bonus = 0;
    let label = "";
    let gpuOnly = false;
    if (intro) {
      if (pay >= intro.min) {
        bonus = capped(intro.percent, intro.cap);
        label = `First top-up bonus (${intro.percent}% extra)`;
        gpuOnly = true;
      }
    } else if (second && capped(second.percent, second.cap) >= bulk) {
      bonus = capped(second.percent, second.cap);
      label = `Second top-up bonus (${second.percent}% extra)`;
      gpuOnly = true;
    } else if (bulk > 0) {
      bonus = bulk;
      label = `Bulk bonus (${tierPct}% extra)`;
    }
    return { hoursCost, diskCost, pay, topUp, bonus, label, gpuOnly, tierPct, tooBig: maxTopup != null && pay > maxTopup };
  }, [gpu, hours, cur, diskActive, diskOpt, minTopup, maxTopup, tiers, intro, second]);

  const shown = useRolling(r.pay);
  // What the wallet receives: the payment plus the bonus this order earns.
  const getTotal = roundMoney(r.pay + r.bonus, cur);
  const shownGet = useRolling(getTotal);

  // The phone bar shows while the receipt's own Pay is off screen.
  useEffect(() => {
    if (stickyBar === "none") return;
    const el = payRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setPayInView(e.isIntersecting), { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [stickyBar]);
  const rootRef = useRef<HTMLDivElement>(null);
  const [reached, setReached] = useState(stickyFrom === "top");
  useEffect(() => {
    if (stickyBar === "none" || stickyFrom === "top") return;
    const el = rootRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setReached(e.isIntersecting || e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, [stickyBar, stickyFrom]);
  // A builder that is not on screen at all (folded behind "Customise your own" on
  // /pricing, display:none) never shows its bar (21 Dec 2026: the folded builder's
  // "Sign up and pay" bar covered the plan tiles on phones). 0x0 = not rendered.
  const [rendered, setRendered] = useState(true);
  useEffect(() => {
    if (stickyBar === "none") return;
    const el = rootRef.current;
    if (!el || !("ResizeObserver" in window)) return;
    const check = () => setRendered(el.getClientRects().length > 0);
    const ro = new ResizeObserver(check);
    ro.observe(el);
    // A 0x0 element gets no first notification: check once now as well.
    queueMicrotask(check);
    return () => ro.disconnect();
  }, [stickyBar]);
  const barOn = stickyBar !== "none" && !payInView && reached && rendered;
  useEffect(() => {
    if (stickyBar !== "fixed") return;
    if (barOn) document.body.dataset.cfSticky = "1";
    else delete document.body.dataset.cfSticky;
    return () => {
      delete document.body.dataset.cfSticky;
    };
  }, [barOn, stickyBar]);

  if (!gpu) return null;

  // One line under the hours, only when it changes what this order should be
  // (owner, 1 Dec 2026: no offer explanations in the builder): how much more
  // reaches the next bonus. A bonus this order already earns is the yellow
  // line in the receipt, not a sentence here.
  const nextTier = !intro && !(second && r.bonus > 0) ? tiers.find((t) => r.pay < t.min) : undefined;
  const tierNote =
    intro && r.pay < intro.min
      ? `Top up ${m(intro.min)} or more for ${intro.percent}% extra GPU credit.`
      : nextTier
        ? `${m(roundMoney(nextTier.min - r.pay, cur))} more gets +${nextTier.percent}% extra credit.`
        : "";

  const renew = (() => {
    if (!today) return null;
    const now = new Date(today);
    const next = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
    return {
      day: ordinal(now.getDate()),
      next: next.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
      short: now.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
    };
  })();

  const steps = [true, hoursTouched, diskActive];
  const pick = (h: number) => {
    setHours(h);
    setHoursTouched(true);
  };
  const pay = (skipDiskAsk = false) => {
    if (r.tooBig) return;
    if (!skipDiskAsk && diskHere && !diskActive && diskOpt && !askedDisk.current) {
      askedDisk.current = true;
      setAskDisk(true);
      return;
    }
    const res: BuilderResult = { amount: r.pay, gpuSlug: gpu.slug, hours, diskGb: diskActive && diskOpt ? diskOpt.sizeGb : null };
    if (onPay) onPay(res);
    else if (where) startGpu({ gpu: gpu.slug, amount: r.pay }, where);
  };
  // A plain top-up of any amount, like Add funds today (owner, 1 Dec 2026): no hours or disk
  // chosen; amount 0 means "no preset" (the dialog / payment step opens empty).
  const payAny = () => {
    const res: BuilderResult = { amount: 0, gpuSlug: gpu.slug, hours: 0, diskGb: null };
    if (onPay) onPay(res);
    else if (where) startGpu({ gpu: gpu.slug, amount: 0 }, `${where}_any_amount`);
  };
  const rolled = (target: number, v: number) => m(target === v ? target : cur === "USD" ? Math.round(v * 100) / 100 : Math.round(v));
  const shownMoney = rolled(r.pay, shown);
  const shownGetMoney = rolled(getTotal, shownGet);
  const firstDisk = disk?.options[0] ?? null;
  // Only on a card that sells My disk (owner, 1 Dec 2026: hidden on the A4000).
  const showDisk = diskHere;

  const row = "min-w-0 px-4 py-4 sm:px-5";
  const payBtnBar =
    "flex min-h-[52px] items-center justify-between gap-3 rounded-full bg-hl px-6 text-[17px] font-bold text-hl-ink shadow-[inset_0_0_0_1px_oklch(17.74%_0.0044_264.46/0.12)] transition hover:brightness-[0.97] active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-blue disabled:opacity-50";
  const bar: ReactNode = (

        <div
          aria-hidden={!barOn}
          className={`${
            stickyBar === "fixed" ? "cf-consent-lift fixed inset-x-0 bottom-0 z-40" : "sticky bottom-0 z-10 -mx-4 mt-4 sm:-mx-6"
          } border-t border-rule bg-paper/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur transition-transform duration-300 motion-reduce:transition-none lg:hidden ${
            barOn ? "translate-y-0" : stickyBar === "fixed" ? "pointer-events-none translate-y-full" : "hidden"
          }`}
        >
          <div className="mx-auto flex max-w-[560px] items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-[12px] leading-4 text-ink-2">
                {gpu.name} · {hours} h{diskActive && diskOpt ? ` · My disk ${diskOpt.sizeGb} GB` : ""}
              </p>
              <p className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
                <span className="font-heading text-[22px] leading-7 font-semibold text-ink">{m(r.pay)}</span>
                {r.bonus > 0 ? (
                  <span className="rounded-[5px] bg-hl px-1.5 text-[12.5px] leading-5 font-bold text-hl-ink">get {m(getTotal)}</span>
                ) : null}
              </p>
            </div>
            <button type="button" onClick={() => pay()} disabled={r.tooBig} tabIndex={barOn ? 0 : -1} data-cf-cta={`${where ?? "builder"}_bar`} className={`${payBtnBar} shrink-0 px-5 text-[16px]`}>
              {payWord === "Pay" ? "Pay" : payWord} <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
  );
  const chip = (on: boolean) => `${chipClass(on)} inline-flex min-h-10 items-center rounded-full px-3.5 text-[14px] tabular-nums`;
  const payBtn =
    "flex min-h-[52px] items-center justify-between gap-3 rounded-full bg-hl px-6 text-[17px] font-bold text-hl-ink shadow-[inset_0_0_0_1px_oklch(17.74%_0.0044_264.46/0.12)] transition hover:brightness-[0.97] active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-blue disabled:opacity-50";

  return (
    <div ref={rootRef} className="min-w-0" data-cf-builder="">
      {heading ? <h2 id={headingId} className="cf-section-title">{heading}</h2> : null}
      {heading && lead ? <p className="cf-section-copy mt-3 max-w-[40rem]">{lead}</p> : null}

      <div
        className={`grid items-start gap-4 lg:gap-6 ${
          reel
            ? reel.large
              ? "lg:grid-cols-[minmax(0,1fr)_330px] xl:grid-cols-[280px_minmax(0,1fr)_310px] 2xl:grid-cols-[400px_minmax(0,1fr)_330px] xl:gap-5"
              : "lg:grid-cols-[minmax(0,1fr)_330px] xl:grid-cols-[250px_minmax(0,1fr)_310px] 2xl:grid-cols-[290px_minmax(0,1fr)_320px] xl:gap-5" : "lg:grid-cols-[minmax(0,1fr)_360px]"
        } ${heading ? "mt-6" : ""}`}
      >
        {reel ? (
          <div className="hidden min-w-0 xl:sticky xl:top-24 xl:block">
            {/* 8 Dec 2026 (owner): the 1-minute setup reel read soft and small
                here; the home page's 30-second reel, at the home size (400 px
                from 1536 px), is the one that looks right. */}
            <ExplainerVideo
              video="how"
              currency={cur}
              where={reel.where}
              preload="metadata"
              caption="How Coreframe works (30 sec)"
              widthClass="max-w-none"
            />
          </div>
        ) : null}
        <div className="min-w-0">
        <div className="min-w-0 divide-y divide-rule overflow-hidden rounded-[20px] border border-rule bg-paper">
          {/* 1. GPU: a 2-up segmented choice */}
          <section className={row} aria-labelledby={`${headingId}-gpu`}>
            <div className="flex items-center gap-2.5">
              <Tick done={steps[0]} />
              <h3 id={`${headingId}-gpu`} className="text-[15px] font-semibold text-ink">Choose your GPU</h3>
              <span className="ml-auto text-[13px] text-ink-3">Billed per minute</span>
            </div>
            <div role="radiogroup" aria-labelledby={`${headingId}-gpu`} className="mt-4 grid grid-cols-2 gap-2">
              {gpus.map((g) => {
                const on = g.slug === gpu.slug;
                return (
                  <button
                    key={g.slug}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => {
                      pickBuilderGpu(g.slug);
                      if (diskGpu) setDiskOn(g.slug === diskGpu.slug);
                    }}
                    className={`cf-lift relative flex min-w-0 flex-col gap-1 rounded-[14px] border-2 px-3 py-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue sm:px-3.5 ${
                      on ? "border-blue bg-blue-soft" : "border-rule bg-paper-2 hover:border-blue/40"
                    }`}
                  >
                    {g.slug === "rtx-5080" ? (
                      <span className="absolute -top-2.5 right-3 rounded-full bg-hl px-2 py-px text-[11px] leading-4 font-bold whitespace-nowrap text-hl-ink shadow-[0_0_0_2px_var(--color-paper,#fff)]">
                        Recommended
                      </span>
                    ) : null}
                    <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <span className="font-heading text-[16px] font-medium text-ink">{g.name}</span>
                      <span className="text-[16px] font-semibold tabular-nums text-ink">
                        {m(g.rate)}
                        <span className="text-[12px] font-normal text-ink-3">/hr</span>
                      </span>
                    </span>
                    <span className="text-[12px] leading-4 text-ink-2">
                      {g.badge ? (
                        <span className="block font-semibold text-blue-ink">{g.badge}</span>
                      ) : null}
                      {/* The whole spec on the card (owner, 1 Dec 2026: no
                          separate GPU list under the builder). */}
                      <span className="block">{g.spec}</span>
                      <span className="block">{g.cpu}</span>
                      <span className="hidden sm:block">{g.disk} system disk</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Hours: slider and presets on one row */}
          <section className={row} aria-labelledby={`${headingId}-hours`}>
            <div className="flex items-center gap-2.5">
              <Tick done={steps[1]} />
              <h3 id={`${headingId}-hours`} className="text-[15px] font-semibold text-ink">How many hours?</h3>
              <span className="ml-auto flex items-baseline gap-2 tabular-nums">
                <span className="font-heading text-[26px] leading-none font-semibold text-ink">{hours} h</span>
                <span className="text-[13px] text-ink-2">{m(r.hoursCost)}</span>
              </span>
            </div>
            <div className={`mt-3 flex flex-col gap-3 ${reel ? "2xl:flex-row 2xl:items-center" : "sm:flex-row sm:items-center"}`}>
              <label htmlFor={`${headingId}-range`} className="sr-only">
                Hours
              </label>
              <input
                id={`${headingId}-range`}
                type="range"
                min={1}
                max={MAX_HOURS}
                step={1}
                value={hours}
                onChange={(e) => pick(Number(e.target.value))}
                className="h-6 w-full min-w-0 flex-1 accent-blue"
                aria-valuetext={`${hours} hours`}
              />
              <div className={`grid grid-cols-5 gap-1.5 ${reel ? "" : "sm:flex"}`}>
                {PRESETS.map((h) => (
                  <button key={h} type="button" aria-pressed={hours === h} onClick={() => pick(h)} className={`${chip(hours === h)} min-h-9 justify-center px-1 text-[13.5px] whitespace-nowrap sm:px-3 sm:text-[14px]`}>
                    {h} h
                  </button>
                ))}
              </div>
            </div>
            {tierNote ? (
              <p className="mt-2 text-[12.5px] leading-[18px] text-ink-2" aria-live="polite">
                {tierNote}
              </p>
            ) : null}
          </section>

          {/* 3. My disk: one row with the switch */}
          {showDisk && disk && diskGpu ? (
            <section className={row} aria-labelledby={`${headingId}-disk`}>
              <div className="flex items-start gap-2.5">
                <Tick done={steps[2]} />
                <div className="min-w-0 flex-1">
                  <h3 id={`${headingId}-disk`} className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] font-semibold text-ink">
                    Keep my Windows (My disk)
                    <span className="rounded-full bg-hl px-2 py-px text-[11.5px] font-bold text-hl-ink">Recommended</span>
                  </h3>
                  <p className="mt-0.5 text-[13px] leading-[18px] text-ink-2">
                    {diskHere ? (
                      <>
                        Your apps and settings stay installed.
                        {firstDisk && !diskActive ? (
                          firstDisk.firstMonth != null ? (
                            <>
                              {" "}From <s className="text-ink-3">{m(firstDisk.price)}</s>{" "}
                              <b className="font-semibold text-ink">{m(firstDisk.firstMonth)}</b> first month.
                            </>
                          ) : (
                            <> From {m(firstDisk.price)} a month.</>
                          )
                        ) : null}
                      </>
                    ) : (
                      `On the ${diskGpu.name} only.`
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={diskActive}
                  aria-labelledby={`${headingId}-disk`}
                  disabled={!diskHere}
                  onClick={() => setDiskOn((v) => !v)}
                  className={`relative mt-0.5 h-[30px] w-[52px] flex-none rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none ${
                    diskActive ? "bg-blue" : "bg-rule-strong"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-[3px] left-[3px] h-6 w-6 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.3)] transition-transform motion-reduce:transition-none ${
                      diskActive ? "translate-x-[22px]" : ""
                    }`}
                  />
                </button>
              </div>
              {diskActive ? (
                <div className="mt-3 flex flex-wrap gap-1.5 pl-[34px]" role="radiogroup" aria-label="Disk size">
                  {disk.options.map((o) => {
                    const on = diskOpt?.sizeGb === o.sizeGb;
                    return (
                      <button key={o.sizeGb} type="button" role="radio" aria-checked={on} onClick={() => setDiskGb(o.sizeGb)} className={`${chip(on)} min-h-9 px-3 text-[13.5px]`}>
                        {o.sizeGb} GB ·{" "}
                        {o.firstMonth != null ? (
                          <>
                            <s className={`mx-1 ${on ? "text-white/60" : "text-ink-3"}`}>{m(o.price)}</s>
                            <b className="font-semibold">{m(o.firstMonth)}</b>
                          </>
                        ) : (
                          <>&nbsp;{m(o.price)}/mo</>
                        )}
                      </button>
                    );
                  })}
                  {diskOpt?.note ? <p className="w-full pt-0.5 text-[13px] leading-5 text-ink-2">{diskOpt.note}</p> : null}
                </div>
              ) : null}
              <details className="group mt-2 pl-[34px]">
                <summary className="inline-flex min-h-8 cursor-pointer list-none items-center gap-1.5 text-[13px] font-medium text-ink-2 underline decoration-rule-strong underline-offset-4 hover:text-ink [&::-webkit-details-marker]:hidden">
                  How My disk billing works
                  <span aria-hidden="true" className="transition-transform group-open:rotate-90 motion-reduce:transition-none">›</span>
                </summary>
                {/* #my-disk-billing: the FAQ's "My disk" link lands here; a fragment inside a closed
                    <details> opens it in Chrome and scrolls to it elsewhere. */}
                <ul id="my-disk-billing" className="mt-2 scroll-mt-28 space-y-1.5 rounded-[12px] border border-rule bg-paper-2 px-3.5 py-3 text-[13px] leading-[1.45] text-ink">
                  {[
                    diskOpt?.firstMonth != null
                      ? `A monthly subscription. Your first month is ${pctOff(diskOpt)}% off (your first disk only); after that it renews at ${m(diskOpt.price)} a month.`
                      : "A monthly subscription, separate from your hours.",
                    renew
                      ? `Renews on the ${renew.day} of every month from your wallet. Next renewal: ${renew.next}.`
                      : "Renews on the same date every month from your wallet.",
                    disk.graceDays ? `If your wallet is short on that day, the disk keeps working for ${disk.graceDays} days so you can add funds.` : null,
                    `${disk.graceDays ? `After those ${disk.graceDays} days the disk is deleted.` : "If it is not paid, the disk is deleted."} We email you before that happens.`,
                    "Remove it any time from My Activity; the month already paid is not refunded.",
                  ]
                    .filter((t): t is string => Boolean(t))
                    .map((t) => (
                      <li key={t} className="flex gap-2">
                        <span className="mt-[7px] h-1.5 w-1.5 flex-none rounded-full bg-blue" aria-hidden="true" />
                        <span>{t}</span>
                      </li>
                    ))}
                </ul>
              </details>
            </section>
          ) : null}
        </div>
        {reel ? (
          <ExplainerVideoButton
            video="how"
            currency={cur}
            where={`${reel.where}_tile`}
            label="Watch how it works (30 sec)"
            className="mt-3 xl:hidden"
          />
        ) : null}
        </div>

        {/* The receipt */}
        <aside
          className="flex min-w-0 flex-col gap-3 rounded-[20px] border border-rule bg-paper p-4 shadow-[0_18px_48px_-16px_rgb(20_30_70/0.16)] sm:p-5 lg:sticky lg:top-24"
          aria-label="Your order"
        >
          <p className="flex justify-between text-[12px] font-semibold tracking-[0.08em] text-ink-2 uppercase">
            <span>Your order</span>
            <span className="tabular-nums">{renew?.short ?? ""}</span>
          </p>
          <ul className="flex flex-col gap-1.5 text-[14px]">
            <li className="flex justify-between gap-3 tabular-nums">
              <span className="min-w-0 text-ink-2">
                {gpu.name} · {hours} h × {m(gpu.rate)}
              </span>
              <span className="text-ink">{m(r.hoursCost)}</span>
            </li>
            {diskActive && diskOpt ? (
              <li key={`disk-${diskOpt.sizeGb}`} className="cf-line-in flex justify-between gap-3 tabular-nums">
                <span className="min-w-0 text-ink-2">
                  My disk {diskOpt.sizeGb} GB, first month
                  {diskOpt.firstMonth != null ? (
                    <span className="ml-1.5 inline-block rounded-full bg-ink/[0.07] px-1.5 text-[11px] font-semibold text-ink">{pctOff(diskOpt)}% off</span>
                  ) : null}
                  <span className="block text-[12px] text-ink-3">then {m(diskOpt.price)}/month</span>
                </span>
                <span className="text-right text-ink">
                  {diskOpt.firstMonth != null ? <s className="mr-1 text-ink-3">{m(diskOpt.price)}</s> : null}
                  {m(r.diskCost)}
                </span>
              </li>
            ) : null}
            {r.topUp > 0 ? (
              <li key="min" className="cf-line-in flex justify-between gap-3 tabular-nums">
                <span className="min-w-0 text-ink-2">Up to the minimum top-up</span>
                <span className="text-ink">{m(r.topUp)}</span>
              </li>
            ) : null}
          </ul>
          <hr className="border-0 border-t border-dashed border-rule-strong" />
          {/* The reward is the headline (owner, 1 Dec 2026): what you pay and
              what your wallet gets side by side, and the extra credit as the
              receipt's one yellow line. Both figures count to their new value. */}
          <div className="grid grid-cols-2 gap-3">
            <div className="min-w-0">
              <p className="text-[13px] leading-5 text-ink-2">You pay</p>
              <p key={r.pay} className="cf-total-bump font-heading text-[30px] leading-none font-semibold tracking-[-0.02em] tabular-nums text-ink sm:text-[32px]" aria-hidden="true">
                {shownMoney}
              </p>
            </div>
            <div className="min-w-0 text-right">
              <p className="text-[13px] leading-5 text-ink-2">You get</p>
              <p key={getTotal} className={`cf-total-bump font-heading text-[30px] leading-none font-semibold tracking-[-0.02em] tabular-nums sm:text-[32px] ${r.bonus > 0 ? "text-blue-ink" : "text-ink"}`} aria-hidden="true">
                {shownGetMoney}
              </p>
            </div>
            <span className="sr-only" aria-live="polite">
              You pay {m(r.pay)}. Your wallet gets {m(getTotal)}.
            </span>
          </div>
          {r.bonus > 0 ? (
            <p key={r.bonus} className="cf-total-bump flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[13px] leading-5 text-ink-2">
              <span className="rounded-[6px] bg-hl px-2 py-0.5 text-[15px] font-bold tabular-nums text-hl-ink">+{m(r.bonus)} extra credit</span>
              <span>{r.label}{r.gpuOnly ? ", for GPU hours" : ""}</span>
            </p>
          ) : (
            <p className="text-[13px] leading-5 text-ink-2">All of it goes into your wallet.</p>
          )}
          <button ref={payRef} type="button" onClick={() => pay()} disabled={r.tooBig} data-cf-cta={where ?? "builder"} className={`${payBtn} w-full`}>
            <span className="tabular-nums">
              {payWord} {m(r.pay)}
            </span>
            <span aria-hidden="true">→</span>
          </button>
          {/* A plain recharge, as visible as Pay's alternative (owner, 1 Dec 2026):
              any amount, pick the GPU later in Connect. */}
          <div className="flex items-center gap-2 text-[12px] text-ink-3" aria-hidden="true">
            <span className="h-px flex-1 bg-rule" />
            or
            <span className="h-px flex-1 bg-rule" />
          </div>
          <button
            type="button"
            onClick={payAny}
            data-cf-cta={`${where ?? "builder"}_any_amount`}
            className="flex min-h-[48px] w-full flex-col items-center justify-center rounded-full border-2 border-ink/80 px-5 py-1.5 text-ink transition hover:bg-ink hover:text-paper"
          >
            <span className="text-[15px] font-semibold">Recharge any amount</span>
            <span className="text-[11.5px] opacity-75">Start working, pick a GPU in the app</span>
          </button>
          <p className="text-[12px] leading-[1.45] text-ink-2">
            {cur === "USD" ? "No GST (export of services)." : "GST included."} Billed by the minute from your wallet
            {diskActive ? "; the disk renews monthly from the same wallet" : ""}.
            {r.topUp > 0 && minTopup ? ` The smallest top-up is ${m(minTopup)}.` : ""}
            {diskActive ? " Set the disk up in My Activity after paying." : ""}
            {r.tooBig && maxTopup ? ` The largest single top-up is ${m(maxTopup)}; choose fewer hours.` : ""}
          </p>
        </aside>
      </div>

      {askDisk && isClient && diskOpt
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center sm:p-4"
              role="dialog"
              aria-modal="true"
              aria-labelledby="disk-ask-title"
              data-closing={askClosing || undefined}
              onClick={() => closeAsk()}
            >
              <div
                className="w-full max-w-md rounded-t-[22px] bg-paper p-6 shadow-xl sm:rounded-[22px]"
                onClick={(e) => e.stopPropagation()}
              >
                <h2 id="disk-ask-title" className="font-heading text-[22px] leading-7 font-medium text-ink">
                  Install all your apps again next time?
                </h2>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-[15px] leading-6 text-ink-2">
                  <li>Without My disk, every session starts on a fresh Windows</li>
                  <li>With My disk, your apps, plugins and files are there: resume work immediately</li>
                </ul>
                <p className="mt-3 text-[14px] text-ink">
                  <b>{diskOpt.sizeGb} GB</b> ·{" "}
                  {diskOpt.firstMonth != null ? (
                    <>
                      <s className="text-ink-3">{m(diskOpt.price)}</s> <b>{m(diskOpt.firstMonth)}</b> first month
                    </>
                  ) : (
                    <b>{m(diskOpt.price)}/month</b>
                  )}
                </p>
                <div className="mt-6 flex flex-col gap-2">
                  <button
                    type="button"
                    className={`${payBtn} w-full justify-center`}
                    onClick={() => {
                      setDiskOn(true);
                      closeAsk();
                    }}
                  >
                    Sure, keep my setup
                  </button>
                  <button
                    type="button"
                    className="cf-btn-secondary min-h-[44px] w-full"
                    onClick={() => {
                      setAskDisk(false);
                      pay(true);
                    }}
                  >
                    I&apos;m okay setting up again each time
                  </button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}

      {/* Phones: the live total and Pay, one tap away while the receipt's Pay
          is off screen. The fixed bar is portalled to <body>: a scroll-reveal
          transform on a section would otherwise pin it to that section. */}
      {stickyBar === "fixed" ? (isClient ? createPortal(bar, document.body) : null) : stickyBar === "sticky" ? bar : null}
    </div>
  );
}
