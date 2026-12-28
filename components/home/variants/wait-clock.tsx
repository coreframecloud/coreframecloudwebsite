"use client";

/**
 * A time counter in place of the payroll counter (owner, 27 Dec 2026: "maybe a
 * time counter, waiting for render").
 *
 * NOT a statistic about anyone: an illustration with its basis printed under
 * it. One designer waiting on renders since the start of today's working day
 * (09:30 India time on the rupee page, 09:30 in the visitor's own day on the
 * dollar page), shown as a clock that ticks once a second. It makes no claim
 * about how long any render takes. Under reduced motion the time is shown
 * once and does not tick.
 *
 * Capped at one working day (copy review, owner 28 Dec 2026): late in the
 * evening, or before 9:30, the raw count read "13:30:00 waiting", which no
 * reader believes. Past 8 hours the clock stops at 08:00:00, a full day.
 */

import { useEffect, useState } from "react";
import type { Currency } from "@/lib/money";
import { startOfWorkday } from "@/components/home/payroll-counter";

const two = (n: number) => String(n).padStart(2, "0");

/** One working day, the most the clock ever shows. */
const MAX_SECS = 8 * 3600;

function Wheel({ ch }: { ch: string }) {
  const d = Number(ch);
  return (
    <span className="cf-odo">
      <span className="cf-odo__strip" style={{ transform: `translateY(-${d * 10}%)` }}>
        {"0123456789".split("").map((n) => (
          <span key={n}>{n}</span>
        ))}
      </span>
    </span>
  );
}

export function WaitClock({
  currency = "INR",
  align = "center",
  className = "",
}: {
  currency?: Currency;
  align?: "center" | "start";
  className?: string;
}) {
  const [secs, setSecs] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setSecs(Math.min(MAX_SECS, Math.floor(startOfWorkday(new Date(), currency) / 1000)));
    tick();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [currency]);

  const parts =
    secs == null
      ? ["00", "00", "00"]
      : [two(Math.floor(secs / 3600)), two(Math.floor((secs % 3600) / 60)), two(secs % 60)];
  const units = ["hours", "minutes", "seconds"];
  const centred = align === "center";

  return (
    <div className={`flex flex-col ${centred ? "items-center text-center" : "items-start"} ${className}`}>
      <div
        role="img"
        aria-label="Illustration: a clock counting the time one designer spends waiting on renders in a working day that starts at 9:30."
        className={`flex flex-col border-y border-rule-strong px-1 py-3 sm:px-6 ${centred ? "items-center" : "items-start"}`}
      >
        <p className="text-[11.5px] font-semibold tracking-[0.14em] text-ink-2 uppercase sm:text-[12px]">
          Time spent waiting on renders today
        </p>
        <p
          aria-hidden="true"
          className="mt-2 flex items-start font-mono text-[clamp(40px,11vw,60px)] leading-none font-medium tracking-[-0.04em] text-ink tabular-nums"
          style={{ visibility: secs == null ? "hidden" : "visible" }}
        >
          {parts.map((p, i) => (
            <span key={units[i]} className="flex items-start">
              {i > 0 ? <span className="px-[0.08em] text-ink-3">:</span> : null}
              <span className="flex flex-col items-center">
                <span className="flex">
                  {p.split("").map((ch, j) => (
                    <Wheel key={j} ch={ch} />
                  ))}
                </span>
                <span className="mt-1.5 font-sans text-[10.5px] font-medium tracking-[0.12em] text-ink-3 uppercase">{units[i]}</span>
              </span>
            </span>
          ))}
        </p>
      </div>
      <p className="mt-2 text-[12.5px] leading-5 text-ink-3">Illustration: one designer's working day, from 9:30.</p>
    </div>
  );
}
