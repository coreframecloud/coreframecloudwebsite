"use client";

/**
 * "Build your workstation" (offer ladder, owner approved 1 Dec 2026): pick a
 * GPU, the hours, and optionally My disk; a receipt totals it as you go and
 * one yellow button pays it.
 *
 * Used twice:
 *   - /pricing (visitors): Pay is the sign-up CTA, the same route as the
 *     GPU ladder's Launch (lib/gpu-start.ts startGpu): sign-up, then the
 *     payment step pre-filled with this amount.
 *   - My Activity (signed in): `onPay` opens the existing top-up dialog with
 *     this amount. The disk itself is set up from the My disk card after the
 *     payment; its first month comes out of this top-up.
 *
 * Every number comes in through props from the rate card, the wallet status
 * or /me/persistent-workstation; nothing here is a typed price. With no disk
 * offer the disk step is not drawn. The disk switch starts OFF (never a
 * pre-ticked paid add-on).
 *
 * Bonus rules (API, topup_bonus): the first-top-up bonus and the bulk bonus
 * never stack; on a second top-up the larger of the second-top-up bonus and
 * the bulk bonus applies. The first and second top-up bonuses are GPU-only.
 */

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Currency } from "@/lib/money";
import { formatMoney } from "@/lib/money";
import { startGpu } from "@/lib/gpu-start";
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

export type BuilderResult = { amount: number; gpuSlug: string; hours: number; diskGb: number | null };

const PRESETS = [5, 10, 25, 50, 100];
const MAX_HOURS = 150;

function Check({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M3 8.5l3.2 3L13 4.5" />
    </svg>
  );
}

function Tick({ done }: { done: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`grid h-7 w-7 flex-none place-items-center rounded-full border-2 transition-colors duration-200 motion-reduce:transition-none ${
        done ? "border-blue bg-blue text-white" : "border-rule-strong text-transparent"
      }`}
    >
      <Check />
    </span>
  );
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
  signedIn = false,
}: {
  currency: Currency;
  gpus: BuilderGpu[];
  /** My disk in this currency; null hides the disk step. Options carry a first-month price only where it applies. */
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
  heading?: string;
  lead?: string;
  signedIn?: boolean;
}) {
  const cur = currency;
  const m = (v: number) => formatMoney(v, cur);
  const diskGpu = disk ? gpus.find((g) => !disk.gpuSlug || g.slug === disk.gpuSlug) ?? null : null;
  const defaultGpu = diskGpu?.slug ?? gpus[0]?.slug ?? "";
  // Until the customer picks one, the default follows the disk offer (which
  // may arrive after the first render on My Activity).
  const [gpuPicked, setGpuSlug] = useState<string | null>(null);
  const gpuSlug = gpuPicked ?? defaultGpu;
  const [hours, setHours] = useState(10);
  const [hoursTouched, setHoursTouched] = useState(false);
  const [diskOn, setDiskOn] = useState(false);
  const [diskGb, setDiskGb] = useState<number | null>(null);
  const today = useToday();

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

  if (!gpu) return null;

  const nextTier = tiers.find((t) => r.pay < t.min);
  const tierNote = intro
    ? `Your first top-up gets ${intro.percent}% extra GPU credit${intro.cap ? `, up to ${m(intro.cap)}` : ""}.${
        tiers.length ? " The bulk bonus starts from your next top-up." : ""
      }`
    : second
      ? `This top-up gets ${second.percent}% extra GPU credit${second.cap ? `, up to ${m(second.cap)}` : ""}, or the bulk bonus if that is larger.${
          nextTier ? ` Top up ${m(roundMoney(nextTier.min - r.pay, cur))} more to reach +${nextTier.percent}%.` : ""
        }`
      : nextTier
        ? `Top up ${m(roundMoney(nextTier.min - r.pay, cur))} more to get +${nextTier.percent}% extra credit.`
        : tiers.length
          ? "You have the highest bonus."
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
  const pay = () => {
    if (r.tooBig) return;
    const res: BuilderResult = { amount: r.pay, gpuSlug: gpu.slug, hours, diskGb: diskActive && diskOpt ? diskOpt.sizeGb : null };
    if (onPay) onPay(res);
    else if (where) startGpu({ gpu: gpu.slug, amount: r.pay }, where);
  };
  const shownMoney = m(r.pay === shown ? r.pay : cur === "USD" ? Math.round(shown * 100) / 100 : Math.round(shown));
  const firstDisk = disk?.options[0] ?? null;

  const card = "min-w-0 rounded-[20px] border border-rule bg-paper p-4 sm:p-6";
  const chip = (on: boolean) =>
    `inline-flex min-h-11 items-center rounded-full border px-4 text-[14px] tabular-nums transition-colors ${
      on ? "border-ink bg-ink text-white" : "border-rule-strong bg-paper text-ink hover:bg-paper-2"
    }`;

  return (
    <div className="min-w-0" data-cf-builder="">
      <h2 id={headingId} className="cf-section-title">{heading}</h2>
      {lead ? <p className="cf-section-copy mt-3 max-w-[40rem]">{lead}</p> : null}

      <div className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-7">
        <div className="flex min-w-0 flex-col gap-4">
          {/* 1. GPU */}
          <section className={card} aria-labelledby={`${headingId}-gpu`}>
            <div className="flex items-center gap-3">
              <Tick done={steps[0]} />
              <h3 id={`${headingId}-gpu`} className="font-heading text-[17px] font-medium text-ink sm:text-[19px]">Choose your GPU</h3>
              <span className="ml-auto hidden text-[13px] text-ink-3 sm:inline">Billed per minute</span>
            </div>
            <div role="radiogroup" aria-labelledby={`${headingId}-gpu`} className="mt-4 grid gap-3 sm:grid-cols-2">
              {gpus.map((g) => {
                const on = g.slug === gpu.slug;
                return (
                  <button
                    key={g.slug}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => {
                      setGpuSlug(g.slug);
                      if (diskGpu && g.slug !== diskGpu.slug) setDiskOn(false);
                    }}
                    className={`flex min-w-0 flex-col gap-1.5 rounded-[16px] border-2 p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
                      on ? "border-blue bg-blue-soft" : "border-rule bg-paper-2 hover:border-blue/40"
                    }`}
                  >
                    <span className="flex items-start justify-between gap-2">
                      <span className="font-heading text-[17px] font-medium text-ink">{g.name}</span>
                      {g.badge ? (
                        <span className="shrink-0 rounded-full bg-tint-blue px-2.5 py-0.5 text-[12px] font-semibold text-blue-ink">{g.badge}</span>
                      ) : null}
                    </span>
                    <span className="text-[13px] leading-5 text-ink-2">{g.spec}</span>
                    <span className="text-[22px] leading-none font-semibold tabular-nums text-ink">
                      {m(g.rate)} <span className="text-[13px] font-normal text-ink-3">per hour</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Hours */}
          <section className={card} aria-labelledby={`${headingId}-hours`}>
            <div className="flex items-center gap-3">
              <Tick done={steps[1]} />
              <h3 id={`${headingId}-hours`} className="font-heading text-[17px] font-medium text-ink sm:text-[19px]">How many hours?</h3>
              <span className="ml-auto text-[13px] tabular-nums text-ink-3">{m(gpu.rate)} / hour</span>
            </div>
            <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-heading text-[40px] leading-none font-semibold tabular-nums text-ink">{hours} h</span>
              <span className="text-[14px] text-ink-2 tabular-nums">
                on the {gpu.name} · {m(r.hoursCost)}
              </span>
            </p>
            <label htmlFor={`${headingId}-range`} className="mt-4 block text-[13px] text-ink-2">
              Drag to set hours
            </label>
            <input
              id={`${headingId}-range`}
              type="range"
              min={1}
              max={MAX_HOURS}
              step={1}
              value={hours}
              onChange={(e) => pick(Number(e.target.value))}
              className="mt-2 w-full accent-blue"
              aria-valuetext={`${hours} hours`}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {PRESETS.map((h) => (
                <button key={h} type="button" aria-pressed={hours === h} onClick={() => pick(h)} className={chip(hours === h)}>
                  {h} h
                </button>
              ))}
            </div>
            {!intro && tiers.length ? (
              <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3" aria-label="Top-up bonus">
                {tiers.map((t) => {
                  const on = r.pay >= t.min;
                  return (
                    <li
                      key={t.min}
                      className={`flex items-center gap-2 rounded-cf border px-3 py-2.5 text-[13px] transition-colors ${
                        on ? "border-blue/40 bg-blue-soft text-ink" : "border-rule text-ink-2"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`grid h-[18px] w-[18px] flex-none place-items-center rounded-full border-2 ${
                          on ? "border-blue bg-blue text-white" : "border-rule-strong text-transparent"
                        }`}
                      >
                        <Check className="h-[11px] w-[11px]" />
                      </span>
                      <span>
                        <b className="font-semibold text-ink">+{t.percent}%</b> from {m(t.min)}
                        <span className="sr-only">{on ? " (reached)" : ""}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : null}
            {tierNote ? (
              <p className="mt-3 text-[13px] leading-5 text-ink-2" aria-live="polite">
                {tierNote}
              </p>
            ) : null}
          </section>

          {/* 3. My disk */}
          {disk && diskGpu ? (
            <section className={`${card} border-2 border-hl`} aria-labelledby={`${headingId}-disk`}>
              <div className="flex items-center gap-3">
                <Tick done={steps[2]} />
                <h3 id={`${headingId}-disk`} className="font-heading text-[17px] font-medium text-ink sm:text-[19px]">Keep my Windows (My disk)</h3>
                <span className="ml-auto shrink-0 rounded-full bg-hl px-2.5 py-0.5 text-[12px] font-bold text-hl-ink">Recommended</span>
              </div>
              <ul className="mt-4 space-y-2 text-[15px] leading-6 text-ink">
                {[
                  "Pick up exactly where you stopped: apps, plugins, settings and files stay installed.",
                  "No setting up Windows again at the start of every session.",
                  "Your own C: drive with admin rights. Install anything your project needs.",
                ].map((t) => (
                  <li key={t} className="flex gap-2.5">
                    <span className="mt-[3px] grid h-[18px] w-[18px] flex-none place-items-center rounded-full bg-tint-blue text-blue-ink" aria-hidden="true">
                      <Check className="h-[11px] w-[11px]" />
                    </span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex items-start gap-4">
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold text-ink">Your own Windows disk, kept between sessions</p>
                  <p className="mt-0.5 text-[13px] leading-5 text-ink-2">
                    {diskHere
                      ? "A monthly subscription, separate from your hours."
                      : `Available on the ${diskGpu.name}. Switch GPU to add your own disk.`}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={diskActive}
                  aria-labelledby={`${headingId}-disk`}
                  disabled={!diskHere}
                  onClick={() => setDiskOn((v) => !v)}
                  className={`relative h-[30px] w-[52px] flex-none rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue disabled:cursor-not-allowed disabled:opacity-45 motion-reduce:transition-none ${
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
                <>
                  <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Disk size">
                    {disk.options.map((o) => {
                      const on = diskOpt?.sizeGb === o.sizeGb;
                      return (
                        <button key={o.sizeGb} type="button" role="radio" aria-checked={on} onClick={() => setDiskGb(o.sizeGb)} className={chip(on)}>
                          {o.sizeGb} GB ·{" "}
                          {o.firstMonth != null ? (
                            <>
                              <s className={`mx-1 ${on ? "text-white/60" : "text-ink-3"}`}>{m(o.price)}</s>
                              <b className="font-semibold">{m(o.firstMonth)}</b>&nbsp;first month
                            </>
                          ) : (
                            <>&nbsp;{m(o.price)} / month</>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-4 rounded-[14px] border border-rule bg-paper-2 px-4 py-3.5">
                    <p className="text-[12px] font-semibold tracking-[0.06em] text-ink-2 uppercase">Monthly subscription</p>
                    <ul className="mt-2 space-y-1.5 text-[14px] leading-[1.45] text-ink">
                      {diskOpt?.firstMonth != null ? (
                        <li className="flex gap-2">
                          <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-blue" aria-hidden="true" />
                          <span>
                            Your first month is <b>{pctOff(diskOpt)}% off</b> (your first disk only). After that it renews at {m(diskOpt.price)} a month.
                          </span>
                        </li>
                      ) : null}
                      <li className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-blue" aria-hidden="true" />
                        <span>
                          Renews {renew ? <>on the <b>{renew.day}</b> of every month</> : "on the same date every month"} from your wallet
                          {renew ? <>. Next renewal: <b>{renew.next}</b></> : null}.
                        </span>
                      </li>
                      {disk.graceDays ? (
                        <li className="flex gap-2">
                          <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-blue" aria-hidden="true" />
                          <span>
                            If your wallet is short on that day, the disk keeps working for <b>{disk.graceDays} days</b> so you can add funds.
                          </span>
                        </li>
                      ) : null}
                      <li className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-blue" aria-hidden="true" />
                        <span>
                          {disk.graceDays ? `After those ${disk.graceDays} days the disk is deleted.` : "If it is not paid, the disk is deleted."} We email you before that happens.
                        </span>
                      </li>
                      <li className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-blue" aria-hidden="true" />
                        <span>Remove it any time from My Activity; the month already paid is not refunded.</span>
                      </li>
                    </ul>
                  </div>
                </>
              ) : null}
            </section>
          ) : null}
        </div>

        {/* The receipt */}
        <aside
          className="flex min-w-0 flex-col gap-3.5 rounded-[22px] border border-rule bg-paper p-5 shadow-[0_18px_48px_-12px_rgb(20_30_70/0.14)] sm:p-6 lg:sticky lg:top-24"
          aria-labelledby={`${headingId}-receipt`}
        >
          <p className="flex justify-between text-[12px] font-semibold tracking-[0.08em] text-ink-2 uppercase">
            <span>Your order</span>
            <span className="tabular-nums">{renew?.short ?? ""}</span>
          </p>
          <h3 id={`${headingId}-receipt`} className="font-heading text-[20px] font-medium text-ink">Your workstation</h3>
          <ul className="flex flex-col gap-2 text-[14px]">
            <li className="flex justify-between gap-3 tabular-nums">
              <span className="min-w-0 text-ink-2">
                {gpu.name} · {hours} h × {m(gpu.rate)}
              </span>
              <span className="text-ink">{m(r.hoursCost)}</span>
            </li>
            {diskActive && diskOpt ? (
              <li key={`disk-${diskOpt.sizeGb}`} className="cf-line-in flex justify-between gap-3 tabular-nums">
                <span className="min-w-0 text-ink-2">
                  My disk {diskOpt.sizeGb} GB · first month
                  {diskOpt.firstMonth != null ? (
                    <span className="ml-1.5 inline-block rounded-full bg-hl px-1.5 text-[11px] font-bold text-hl-ink">{pctOff(diskOpt)}% off</span>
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
            {r.bonus > 0 ? (
              <li key={r.label} className="cf-line-in flex justify-between gap-3 tabular-nums">
                <span className="min-w-0 text-ink-2">{r.label}</span>
                <span className="font-semibold text-blue">+{m(r.bonus)}</span>
              </li>
            ) : null}
          </ul>
          <hr className="border-0 border-t border-dashed border-rule-strong" />
          <div className="flex items-end justify-between gap-3">
            <span className="text-[14px] text-ink-2">Total today</span>
            <span key={r.pay} className="cf-total-bump font-heading text-[44px] leading-none font-semibold tracking-[-0.02em] tabular-nums text-ink" aria-hidden="true">
              {shownMoney}
            </span>
            <span className="sr-only" aria-live="polite">Total today {m(r.pay)}</span>
          </div>
          <div className="flex gap-1.5" aria-hidden="true">
            {steps.slice(0, disk && diskGpu ? 3 : 2).map((on, i) => (
              <i key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 motion-reduce:transition-none ${on ? "bg-hl" : "bg-rule"}`} />
            ))}
          </div>
          {disk && diskGpu && !diskActive && firstDisk ? (
            <button
              type="button"
              onClick={() => {
                setGpuSlug(diskGpu.slug);
                setDiskGb(firstDisk.sizeGb);
                setDiskOn(true);
              }}
              className="flex items-center justify-between gap-3 rounded-cf border border-dashed border-ink/30 px-3.5 py-2.5 text-left text-[14px] text-ink transition-colors hover:bg-paper-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              <span>
                <b className="font-semibold">Add My disk</b> · recommended
                <span className="block text-[13px] text-ink-2">Keep your Windows between sessions</span>
              </span>
              <span className="shrink-0 text-right tabular-nums">
                {firstDisk.firstMonth != null ? (
                  <>
                    <s className="text-ink-3">{m(firstDisk.price)}</s> +{m(firstDisk.firstMonth)}
                    <span className="block text-[12px] text-ink-3">first month</span>
                  </>
                ) : (
                  <>+{m(firstDisk.price)}/mo</>
                )}
              </span>
            </button>
          ) : null}
          <div className="flex justify-between gap-3 rounded-cf bg-tint-blue px-3.5 py-2.5 text-[14px] tabular-nums text-ink">
            <span>
              Goes into your wallet
              {r.bonus > 0 ? (
                <span className="block text-[12px] text-ink-2">
                  includes {m(r.bonus)} bonus {r.gpuOnly ? "for GPU hours" : "credit"}
                </span>
              ) : null}
            </span>
            <b className="font-semibold">{m(roundMoney(r.pay + r.bonus, cur))}</b>
          </div>
          <button
            type="button"
            onClick={pay}
            disabled={r.tooBig}
            data-cf-cta={where ?? "builder"}
            className="flex min-h-14 w-full items-center justify-between gap-3 rounded-full bg-hl px-6 text-[17px] font-bold text-hl-ink shadow-[inset_0_0_0_1px_oklch(17.74%_0.0044_264.46/0.12)] transition hover:brightness-[0.97] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-blue disabled:opacity-50"
          >
            <span className="tabular-nums">
              {payWord} {m(r.pay)}
            </span>
            <span aria-hidden="true">→</span>
          </button>
          <p className="text-[12px] leading-[1.5] text-ink-2">
            {cur === "USD" ? "No GST (export of services)." : "GST included."} Hours are taken from your wallet by the minute
            {diskActive ? "; the disk renews monthly from the same wallet" : ""}.
            {r.topUp > 0 && minTopup ? ` The smallest top-up is ${m(minTopup)}.` : ""}
            {r.gpuOnly && r.bonus > 0 ? " The bonus is for GPU hours only." : ""}
            {diskActive
              ? signedIn
                ? " After paying, set the disk up in the My disk card; its first month comes from this top-up."
                : " After sign-up and payment, set the disk up in My Activity; its first month comes from this top-up."
              : ""}
            {r.tooBig && maxTopup ? ` The largest single top-up is ${m(maxTopup)}; choose fewer hours.` : ""}
          </p>
        </aside>
      </div>
    </div>
  );
}
