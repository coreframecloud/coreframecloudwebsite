"use client";

/**
 * The payroll counter under the home hero (owner, 1 Dec 2026).
 *
 * NOT a statistic about anyone: an illustration with its basis printed under
 * it. Three designers at a typical salary, waiting on renders since the start
 * of today's working day (09:30 India time, or 09:30 in the visitor's own
 * day for the dollar page), ticking up every second. It starts big because it
 * counts from the start of the day, and it keeps growing while you read.
 */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Currency } from "@/lib/money";

const BASIS = {
  // ₹60,000 a month per designer, 176 working hours: ≈ ₹341/h; three people ≈ ₹1,023/h.
  INR: { perPersonMonth: 60000, label: "₹60,000 a month", locale: "en-IN", sym: "₹" },
  // $4,500 a month per designer: ≈ $25.57/h; three people ≈ $76.70/h.
  USD: { perPersonMonth: 4500, label: "$4,500 a month", locale: "en-US", sym: "$" },
} as const;
const PEOPLE = 3;
const HOURS_PER_MONTH = 176;

function startOfWorkday(now: Date, cur: Currency): number {
  // INR: 09:30 IST. USD: 09:30 in the visitor's own time zone.
  if (cur === "INR") {
    const ist = new Date(now.getTime() + (330 + now.getTimezoneOffset()) * 60000);
    const start = new Date(ist);
    start.setHours(9, 30, 0, 0);
    let ms = ist.getTime() - start.getTime();
    if (ms < 0) ms += 24 * 3600 * 1000; // before 09:30: count from yesterday's start
    return ms;
  }
  const start = new Date(now);
  start.setHours(9, 30, 0, 0);
  let ms = now.getTime() - start.getTime();
  if (ms < 0) ms += 24 * 3600 * 1000;
  return ms;
}

export function PayrollCounter({ currency = "INR" }: { currency?: Currency }) {
  const b = BASIS[currency === "USD" ? "USD" : "INR"];
  const perSecond = (b.perPersonMonth / HOURS_PER_MONTH / 3600) * PEOPLE;
  const [value, setValue] = useState<number | null>(null);
  // Hover (or keyboard focus) holds the number still so it can be read (owner, 2 Dec 2026).
  const paused = useRef(false);
  const [isPaused, setIsPaused] = useState(false);
  const hold = (on: boolean) => {
    paused.current = on;
    setIsPaused(on);
  };

  useEffect(() => {
    const tick = () => {
      if (paused.current) return;
      // Since 9:30 this morning, no cap: it must always be visibly moving.
      const secs = startOfWorkday(new Date(), currency) / 1000;
      setValue(secs * perSecond);
    };
    tick();
    const id = window.setInterval(tick, 100);
    return () => window.clearInterval(id);
  }, [currency, perSecond]);

  const shown =
    value == null
      ? "—"
      : `−${b.sym}${value.toLocaleString(b.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="mx-auto mt-6 flex max-w-[44rem] flex-col items-center">
      {/* Warning colour, minus sign (owner, 2 Dec 2026): this is money going out. */}
      <div
        className="cf-payroll-counter flex flex-col items-center rounded-2xl border px-6 py-3 transition-colors sm:px-8"
        data-paused={isPaused ? "true" : undefined}
        onMouseEnter={() => hold(true)}
        onMouseLeave={() => hold(false)}
        onFocus={() => hold(true)}
        onBlur={() => hold(false)}
        tabIndex={0}
        aria-label="Payroll spent waiting on renders today. Hover or focus to pause."
      >
        <p className="cf-payroll-counter__label text-[11px] font-semibold tracking-[0.08em] uppercase sm:text-[12px] sm:tracking-[0.14em]">
          Payroll spent waiting on renders today{isPaused ? " · paused" : ""}
        </p>
        <p
          className="cf-payroll-counter__value mt-1 font-heading text-[clamp(40px,6vw,64px)] leading-none font-semibold tabular-nums tracking-[-0.02em]"
          aria-live="off"
        >
          {shown}
        </p>
      </div>
      <p className="mt-2 text-[12px] text-ink-3">
        Illustration: {PEOPLE} designers at {b.label}, waiting since 9:30 this morning.
      </p>
      <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
        <p className="text-[15px] leading-6 text-ink-2 sm:text-[16px]">Put the render on our GPU and deliver on time.</p>
        <Link href="#build" className="cfh-pill-dark cf-press min-h-11 px-6 text-[15px]" data-cf-cta="payroll_stop_it">
          Stop it &rarr;
        </Link>
      </div>
    </div>
  );
}
