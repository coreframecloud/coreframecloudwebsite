"use client";

/**
 * My Activity at a glance (owner, 23 Nov 2026): the session the customer is in
 * (or their last one) and the month so far. (Recent-session cards and the N:
 * tile went 1 Dec 2026: the Activity list and the Your files card say the same.)
 * Everything here is read from data the page already loads.
 */

import { useEffect, useState } from "react";
import { formatMoney, type Currency } from "@/lib/money";

export interface GlanceSession {
  id: string | number;
  status: string;
  login_time: string;
  logout_time: string | null;
  billable_minutes: number;
  billed_amount_rupees: number;
  stream_started_at?: string | null;
  gpu_name?: string | null;
}

const ENDED = new Set(["ended", "cancelled", "canceled", "failed", "expired"]);

export function isLive(s: GlanceSession): boolean {
  return !s.logout_time && !ENDED.has(String(s.status).toLowerCase());
}

function money(x: number, cur: Currency): string {
  if (cur === "USD") return formatMoney(Math.abs(x), "USD");
  const whole = Math.abs(x - Math.round(x)) < 0.005;
  return `₹${Math.abs(x).toLocaleString("en-IN", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  })}`;
}

export function duration(mins: number): string {
  const m = Math.max(0, Math.round(mins));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h} h ${r} m` : `${h} h`;
}

function when(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const y = new Date();
  y.setDate(today.getDate() - 1);
  const time = d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  if (d.toDateString() === today.toDateString()) return `Today, ${time}`;
  if (d.toDateString() === y.toDateString()) return `Yesterday, ${time}`;
  return `${d.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}, ${time}`;
}

const label = (s: GlanceSession) => s.gpu_name?.replace(/^NVIDIA\s+/, "") || "GPU workstation";

/** The live session, or the last one. */
export function NowTile({ sessions, currency }: { sessions: GlanceSession[]; currency: Currency }) {
  const live = sessions.find(isLive);
  const last = sessions.find((s) => !isLive(s));
  // A clock for the live timer, ticked every 30 s (never read during render).
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (!live) return;
    const tick = () => setNow(Date.now());
    tick();
    const t = setInterval(tick, 30_000);
    return () => clearInterval(t);
  }, [live]);
  return (
    <section className="cf-glass flex flex-col p-4 sm:p-5">
      <h2 className="text-[13px] font-semibold tracking-[0.08em] text-ink-2 uppercase">{live ? "Right now" : "Last session"}</h2>
      {live ? (
        <>
          <p className="mt-3 flex items-center gap-2 font-display text-lg leading-6 font-semibold text-ink">
            <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue/60 motion-reduce:hidden" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-blue" />
            </span>
            {label(live)}
          </p>
          <p className="mt-1 text-sm tabular-nums text-ink-2">
            {live.stream_started_at && now != null
              ? `Streaming for ${duration((now - new Date(live.stream_started_at).getTime()) / 60000)}`
              : "Getting ready"}
          </p>
          <p className="mt-auto pt-2 text-xs text-ink-3">Billed per minute while you stream.</p>
        </>
      ) : last ? (
        <>
          <p className="mt-3 font-display text-lg leading-6 font-semibold text-ink">{label(last)}</p>
          <p className="mt-1 text-sm tabular-nums text-ink-2">
            {duration(last.billable_minutes)} · {money(last.billed_amount_rupees, currency)}
          </p>
          <p className="mt-auto pt-2 text-xs text-ink-3">{when(last.login_time)}</p>
        </>
      ) : (
        <>
          <p className="mt-3 font-display text-lg leading-6 font-semibold text-ink">No sessions yet</p>
          <p className="mt-1 text-sm leading-6 text-ink-2">Launch a workstation from the Connect app.</p>
        </>
      )}
    </section>
  );
}

/** Sessions started this calendar month. */
export function MonthTile({ sessions, currency }: { sessions: GlanceSession[]; currency: Currency }) {
  const now = new Date();
  const mine = sessions.filter((s) => {
    const d = new Date(s.login_time);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });
  const minutes = mine.reduce((a, s) => a + (s.billable_minutes || 0), 0);
  const spent = mine.reduce((a, s) => a + (s.billed_amount_rupees || 0), 0);
  return (
    <section className="cf-glass flex flex-col p-4 sm:p-5">
      <h2 className="text-[13px] font-semibold tracking-[0.08em] text-ink-2 uppercase">This month</h2>
      <p className="mt-3 font-display text-2xl leading-none font-semibold tabular-nums text-ink">{duration(minutes)}</p>
      <p className="mt-2 text-sm tabular-nums text-ink-2">
        {mine.length} {mine.length === 1 ? "session" : "sessions"} · {money(spent, currency)}
      </p>
      <p className="mt-auto pt-2 text-xs text-ink-3">
        {now.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
      </p>
    </section>
  );
}
