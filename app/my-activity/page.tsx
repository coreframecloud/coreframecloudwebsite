"use client";

import { TutorialThumb } from "@/components/my-activity/tutorial-card";
import { ConfirmEmailNote } from "@/components/account/confirm-email-note";
import ConnectionCheck from "@/components/my-activity/connection-check";
import { MonthTile, NowTile, type GlanceSession } from "@/components/my-activity/glance-tiles";
import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import TopUpDialog, { type BulkTier, type FixedCheckout } from "@/components/wallet/top-up-dialog";
import { BonusLadder } from "@/components/wallet/bonus-ladder";
import { NewYearOfferNote } from "@/components/wallet/new-year-offer";
import { newYearFor, type NewYearOffer } from "@/lib/new-year-offer";
import ActivityList, {
  type LedgerRow,
  type PaymentRow,
  type SessionRow,
} from "@/components/wallet/activity-list";
import { announceWallet } from "@/components/wallet/wallet-events";
import SignInSecurity from "@/components/account/sign-in-security";
import MobileNumberCard from "@/components/account/mobile-number-card";
import MyTeamCard from "@/components/team/my-team-card";
import PersistentWorkstationCard from "@/components/account/persistent-workstation-card";
import BuildWorkstationPanel from "@/components/wallet/build-workstation-panel";
import { PlansNudge, curatedPlans } from "@/components/pricing/curated-plans";
import type { BlockOffer, BlockOfferPack } from "@/lib/block-bookings";
import { packOrder, passOrder, starterOrder, type PlanOrder } from "@/lib/plan-checkout";
import { LicenceCard, PassesCard, ProjectPackCard, StarterOfferCard, useGpuExtras } from "@/components/my-activity/gpu-extras";
import type { ProjectPackOffer } from "@/lib/project-pack";
import type { StarterOffer } from "@/lib/starter-offer";
import { apiFetch, forgetLocalSession, isSignedIn, rememberUser, sessionMarker } from "@/lib/session";
import { trackEvent } from "@/lib/analytics";
import {
  introOfferFor,
  introOfferForAccount,
  publicGpus,
  shortGpuName,
} from "@/lib/rate-card";
import { useRateCard } from "@/lib/use-rate-card";
import { cleanSlug, clearGpuChoice, downloadPath, readGpuChoice, saveGpuChoice } from "@/lib/gpu-start";
import { API_BASE } from "@/lib/api-base";
import { formatMoney, parseCurrency, type Currency } from "@/lib/money";

const API = API_BASE;

interface WalletData {
  wallet_balance_rupees: number;
  // Unified wallet (13 Oct 2026): one wallet for GPU, CFD and Studio. The
  // intro bonus inside the balance is for GPU time only, so the part usable
  // everywhere is sent too. Optional: an older control plane omits them.
  spendable_everywhere_rupees?: number;
  gpu_only_bonus_rupees?: number;
  gpu_only_bonus_expires_at?: string | null;
  bulk_topup_tiers?: BulkTier[];
  /** Offer ladder (1 Dec 2026): the open second-top-up offer, else null. */
  second_topup_offer?: { percent?: number | null; cap?: number | null; currency?: string; ends_at?: string; validity_days?: number | null } | null;
  /** "Hello 2027" New Year bonus (21 Dec 2026): eligible accounts inside the window only, else null. */
  new_year_offer?: NewYearOffer | null;
  // The whole wallet and the Studio-only part of it (13 Oct 2026).
  wallet_total_rupees?: number;
  studio_only_rupees?: number;
  studio_only_bonus_expires_at?: string | null;
  // Per-customer override, NOT_NULL DEFAULT 99. Do not display it — since rates
  // moved to the rate card it is a number nobody is billed, and showing it as
  // "₹99/hr GPU rate" next to a real ₹399 charge is how billing disputes start.
  hourly_rate_rupees_per_hour: number;
  trial_credit_hours: number;
  // Cheapest live rate for this customer's segment. This is the one to show.
  gpu_rate_from_rupees: number | null;
  next_expiry: { expires_at: string; amount_rupees: number } | null;
  credit_validity_days: number;
  // Spendable NOW, from the server. Not `trial_credit_hours`, which keeps its
  // granted value after expiry so support can explain where credit went.
  trial_minutes_remaining: number;
  trial_granted_minutes: number;
  trial_granted_at: string | null;
  trial_expires_at: string | null;
  trial_storage_gb: number;
  trial_storage_expires_at: string | null;
  storage_used_bytes: number;
  storage_quota_bytes: number | null;
  storage_quota_gb: number;
  storage_free_gb: number;
  storage_free_tier_gb: number;
  storage_billing_active?: boolean;
  storage_allowance_gb?: number;
  storage_billable_gb?: number;
  storage_daily_charge_rupees?: number;
  storage_month_to_date_rupees?: number;
  storage_rate_rupees_per_tb_month?: number;
  storage_dunning_stage?: string;
  storage_paid_cap_gb: number;
  storage_paid_unlocked: boolean;
  /** 1 Dec 2026 (owner: no free storage): true = no drive until the first paid
   *  top-up. Absent on an older control plane. */
  storage_starts_on_topup?: boolean;
  storage_status_text?: string | null;
  storage_retention_days: number;
  storage_retention_active_minutes: number;
  // Paid-first onboarding (10 Oct 2026). Optional: an older control plane
  // omits them, and then neither the intro card nor the "add funds to start"
  // state is shown — the page reads exactly as it did before.
  paid_access?: boolean;
  intro_offer_available?: boolean;
  min_topup_rupees_now?: number;
  /** First top-up A/B (22 Oct 2026): this account's own offer — the arm and
   *  the price / hours / bonus it is served. The intro card and the top-up
   *  dialog show these, never the public rate card's numbers. Absent on an
   *  older control plane, which then means the rate card's offer. */
  intro_variant?: string | null;
  intro_offer_price_rupees_now?: number | null;
  intro_offer_hours_now?: number | null;
  intro_offer_bonus_rupees_now?: number | null;
  /** 23 Nov 2026: the first top-up's bonus is this percent of it, capped. */
  intro_offer_bonus_percent_now?: number | null;
  intro_offer_bonus_cap_now?: number | null;
  /** ISO-3166 alpha-2 from sign-up; preselects the billing country. */
  country_code?: string | null;
  /** 15 Oct 2026: "INR" | "USD" (null: no country yet). Every `*_rupees`
   *  money field here is in THIS currency, whatever its name says. Absent on
   *  an older control plane, which is INR-only. */
  wallet_currency?: string | null;
  /** The currency of the wallet that PAYS: the organisation's for a member
   *  of one, else the same as wallet_currency. The balance is in it. */
  billing_currency?: string | null;
  /** File retention (1 Dec 2026): the sentence to show, e.g. "Your files are
   *  kept until 31 Dec. Any paid top-up extends it."; null when nothing is true to say. */
  files_kept_until?: string | null;
  files_kept_text?: string | null;
}

function formatBytes(bytes: number): string {
  if (!bytes) return "0 GB";
  const gb = bytes / 1024 ** 3;
  if (gb < 0.1) return `${(bytes / 1024 ** 2).toFixed(0)} MB`;
  return `${gb.toFixed(gb < 10 ? 1 : 0)} GB`;
}

/**
 * Your files on N: (1 Dec 2026 rework): how full the drive is, how long the
 * files are kept (the API's own sentence, files_kept_text), any storage bill,
 * and where to save. Replaces the separate Storage card, the "Your files"
 * tile and the "Where your work is saved" panel, which said the same three
 * times.
 */
function FilesCard({ wallet }: { wallet: WalletData | null }) {
  if (!wallet) return null;
  // Storage is billed in the account's currency (wallet_currency).
  const sym = parseCurrency(wallet.wallet_currency) === "USD" ? "$" : "₹";
  const quotaGb =
    wallet.storage_quota_gb ||
    (wallet.storage_quota_bytes ? Math.round(wallet.storage_quota_bytes / 1024 ** 3) : 0);
  const used = wallet.storage_used_bytes ?? 0;
  const frac = quotaGb > 0 ? Math.min(1, used / (quotaGb * 1024 ** 3)) : 0;
  const kept =
    wallet.files_kept_text ||
    "Kept until 30 days after your last paid top-up (10 days after a package ends). Any paid top-up extends it.";

  // No free storage (owner, 1 Dec 2026): an unpaid account has no drive yet, so
  // no ring, no quota and no "where to save" pointers - one line only.
  if (wallet.storage_starts_on_topup) {
    return (
      <section id="where-work-is-saved" className="cf-glass scroll-mt-24 p-4 sm:p-5" aria-labelledby="files-heading" data-cf-section="files">
        <h2 id="files-heading" className="font-heading text-[20px] leading-7 font-medium text-ink">Your files</h2>
        <p className="mt-3 text-[14px] leading-6 text-ink" data-cf-storage="starts-on-topup">
          {wallet.storage_paid_cap_gb || 50} GB of storage starts with your first top-up.
        </p>
      </section>
    );
  }

  return (
    <section id="where-work-is-saved" className="cf-glass scroll-mt-24 p-4 sm:p-5" aria-labelledby="files-heading" data-cf-section="files">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id="files-heading" className="font-heading text-[20px] leading-7 font-medium text-ink">Your files</h2>
        <span className="text-[13px] text-ink-3">
          <span className="font-mono font-semibold text-ink">N:</span> Coreframe Datalake
        </span>
      </div>

      {/* Ring instead of a bar (owner, 1 Dec 2026: easier to read at a glance). */}
      <div className="mt-3 flex items-center gap-4">
        {quotaGb ? (
          <svg viewBox="0 0 64 64" className="h-20 w-20 flex-none -rotate-90" role="img" aria-label={`${Math.round(frac * 100)}% of ${quotaGb} GB used`}>
            <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" strokeWidth="8" className="text-ink/10" />
            <circle
              cx="32"
              cy="32"
              r="26"
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              className={frac > 0.9 ? "stroke-destructive" : "stroke-blue"}
              strokeDasharray={`${(used > 0 ? Math.max(0.015, frac) : 0) * 2 * Math.PI * 26} ${2 * Math.PI * 26}`}
            />
          </svg>
        ) : null}
        <div className="min-w-0">
          <div className="flex items-end gap-2">
            <span className="font-display text-3xl leading-none font-bold tabular-nums text-ink">{formatBytes(used)}</span>
            {quotaGb ? <span className="pb-0.5 text-sm text-ink-2">of {quotaGb} GB</span> : null}
          </div>
          {quotaGb ? (
            <p className="mt-1 text-[13px] text-ink-2 tabular-nums">
              {Math.round(frac * 100)}% used · {Math.max(0, quotaGb - used / 1024 ** 3).toFixed(1)} GB free
            </p>
          ) : null}
          {/* Only where the 50 GB allowance applies (a paid account). */}
          {wallet.storage_paid_unlocked || wallet.paid_access ? (
            <p className="mt-2 text-[13px] leading-5 text-ink-2">
              Above your {wallet.storage_allowance_gb ?? 50} GB allowance, storage is charged pro rata from your wallet
              {wallet.storage_rate_rupees_per_tb_month != null ? ` (${sym}${wallet.storage_rate_rupees_per_tb_month}/TB a month, daily)` : ""}.
            </p>
          ) : null}
        </div>
      </div>
      <p className="mt-3 text-[14px] leading-6 text-ink">{kept}</p>

      {/* The standing daily charge, shown before it has taken anything. */}
      {(wallet.storage_daily_charge_rupees ?? 0) > 0 && (
        <div className="cf-glass-inset mt-4 border-l-2! border-l-blue! px-4 py-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <span className="text-sm text-ink">
              <b>{sym}{(wallet.storage_daily_charge_rupees ?? 0).toFixed(2)} a day</b> for the{" "}
              {(wallet.storage_billable_gb ?? 0).toFixed(1)} GB above your {wallet.storage_allowance_gb ?? 50} GB
            </span>
            <span className="font-mono text-xs whitespace-nowrap tabular-nums text-ink-2">
              {sym}{(wallet.storage_month_to_date_rupees ?? 0).toFixed(2)} this month
            </span>
          </div>
          <p className="mt-1 text-xs leading-5 text-ink-2">
            From your wallet each morning{wallet.storage_rate_rupees_per_tb_month != null ? ` at ${sym}${wallet.storage_rate_rupees_per_tb_month}/TB/month` : ""}.
            Delete what you don&rsquo;t need and it stops the same day.
          </p>
        </div>
      )}

      {/* An open storage bill: says what is true, and that nothing is gone. */}
      {wallet.storage_dunning_stage && wallet.storage_dunning_stage !== "current" && (
        <div className="cf-glass-inset mt-3 border-l-2! border-l-destructive! px-4 py-3">
          <p className="text-sm font-semibold text-ink">A storage charge could not be taken.</p>
          <p className="mt-1 text-xs leading-5 text-ink-2">
            {wallet.storage_dunning_stage === "read_only"
              ? "Your storage is read-only for now. Every file is still there and downloadable."
              : wallet.storage_dunning_stage === "sessions_blocked"
              ? "New GPU sessions are paused until this clears. Your files are untouched."
              : "Nothing has been deleted. Add funds and it clears on the next daily charge."}{" "}
            Your first {wallet.storage_allowance_gb ?? 50} GB is never affected.
          </p>
        </div>
      )}

      {/* Where to save, as three short pointers (one line each, 8 Dec 2026). */}
      <ul className="mt-3 space-y-1.5">
        {[
          { k: "Kept", c: "text-[#1f6f66]", t: <>Everything under <span className="font-mono text-ink">N:\</span>, every session.</> },
          { k: "Erased", c: "text-destructive", t: <>Desktop, Downloads and <span className="font-mono text-ink">C:\</span>, unless you have My disk.</> },
          { k: "Tip", c: "text-blue", t: <>Keep the whole project folder on N:, textures included.</> },
        ].map((x) => (
          <li key={x.k} className="flex gap-2 text-[13.5px] leading-5 text-ink-2">
            <span className={`w-14 flex-none text-[12px] leading-5 font-semibold tracking-[0.08em] uppercase ${x.c}`}>{x.k}</span>
            <span className="min-w-0">{x.t}</span>
          </li>
        ))}
      </ul>
      <a href="/how-to-use#saving-your-work" className="mt-1 inline-flex min-h-11 items-center text-[14px] font-medium text-blue underline-offset-4 hover:underline">
        Saving your work: the guide
      </a>
    </section>
  );
}

function formatRupees(x: number, currency: Currency = "INR"): string {
  if (currency === "USD") return formatMoney(Math.abs(x), "USD");
  const whole = Math.abs(x - Math.round(x)) < 0.005;
  return `₹${Math.abs(x).toLocaleString("en-IN", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  })}`;
}

type TopUpNext = { label: string; text?: string; href?: string; onClick?: () => void };

interface UserInfo {
  full_name: string;
  email: string;
  id: string;
  role?: string;
  customer_type?: string;
  /** E.164, from /auth/me once the mobile is on file. */
  phone_number?: string | null;
  /** False after a phone-first sign-up until the inbox link is opened (30 Dec 2026). */
  email_verified?: boolean;
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

const LEDGER_FIRST = 100;
const LEDGER_MAX = 500; // the API's own cap on `limit`

interface ActivityData {
  wallet: WalletData | null;
  sessions: SessionRow[];
  payments: PaymentRow[];
  ledger: LedgerRow[] | null;
  pooled: boolean;
  limit: number;
}

/** Everything the page shows, in one go. Throws "auth_failed" on 401 and
 *  "forbidden" on 403; anything else (network, a missing endpoint) reads as
 *  empty, so one failing list never blanks the page. */
async function fetchActivity(_session: string, ledgerLimit: number): Promise<ActivityData> {
  const authFetch = async (url: string) => {
    try {
      // no-store: the browser must never answer these from its cache, or a
      // re-read after a top-up shows the balance from before it. The session
      // is the HttpOnly cookie (lib/session.ts), renewed once on a 401.
      const r = await apiFetch(url, { cache: "no-store" });
      // 401 = the token is bad; sign them out.
      // 403 = the token is fine but this account may not use the page. That
      // USED to mean "not verified" and always went to /verify; now only a
      // pending account belongs there (checked by the caller), and a suspended
      // or otherwise refused one is told so instead of looping through /verify.
      // 402 = paid access required; the page itself still renders.
      if (r.status === 401) throw new Error("auth_failed");
      if (r.status === 403) throw new Error("forbidden");
      if (!r.ok) return null;
      return r.json();
    } catch (err: unknown) {
      if (err instanceof Error && ["auth_failed", "forbidden"].includes(err.message)) throw err;
      return null;
    }
  };
  const [w, s, p, l] = await Promise.all([
    authFetch(`${API}/me/wallet`),
    authFetch(`${API}/me/sessions`),
    authFetch(`${API}/payments/history`),
    authFetch(`${API}/me/wallet/ledger?limit=${ledgerLimit}`),
  ]);
  return {
    wallet: w ?? null,
    sessions: Array.isArray(s) ? s : [],
    payments: Array.isArray(p) ? p : [],
    ledger: Array.isArray(l?.rows) ? l.rows : null,
    pooled: l?.pooled === true,
    limit: ledgerLimit,
  };
}

/** The invoice PDF endpoint needs the session, so it is fetched with the
 *  cookie and opened as a blob. Revoked after a beat so the tab keeps working. */
async function openInvoice(invoiceId: number) {
  if (!isSignedIn()) return;
  const res = await apiFetch(`${API}/invoices/${invoiceId}/pdf`);
  if (!res.ok) {
    alert("That invoice could not be opened. Please contact support@coreframecloud.com.");
    return;
  }
  const url = URL.createObjectURL(await res.blob());
  window.open(url, "_blank", "noopener");
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export default function MyActivityPage() {
  const [mounted, setMounted] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserInfo | null>(null);
  const [wallet, setWallet] = useState<WalletData | null>(null);
  // The account's currency (wallet_currency); every wallet amount is in it.
  const cur: Currency = parseCurrency(wallet?.wallet_currency) ?? "INR";
  // A member's balance is the organisation's wallet, in its currency.
  const balSym = (parseCurrency(wallet?.billing_currency) ?? cur) === "USD" ? "$" : "₹";
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [ledger, setLedger] = useState<LedgerRow[]>([]);
  const [ledgerPooled, setLedgerPooled] = useState(false);
  // The ledger has no offset or cursor (16 Oct 2026), only `limit` (max 500):
  // "Show more" past what is loaded asks again with a bigger limit.
  const ledgerLimit = useRef(LEDGER_FIRST);
  const [ledgerMore, setLedgerMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const tokenRef = useRef<string | null>(null);
  const lastRefresh = useRef(0);
  const pendingTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [loading, setLoading] = useState(true);
  // The header's wallet chip links to /my-activity#add-funds, so arriving with
  // that hash opens the dialog straight away rather than landing the customer
  // on a page and making them hunt for the button they just clicked.
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [topUpIfUnpaid, setTopUpIfUnpaid] = useState(false);
  useEffect(() => {
    if (!topUpIfUnpaid || !wallet) return;
    setTopUpIfUnpaid(false);
    if (wallet.paid_access === false) setTopUpOpen(true);
  }, [topUpIfUnpaid, wallet]);
  const [topUpPreset, setTopUpPreset] = useState<number | null>(null);
  // The minimal checkout step (1 Dec 2026): "fixed" when the amount was already
  // chosen in the builder (here, or before sign-up), "any" for the builder's
  // "add any amount"; null is the full Add funds dialog with its preset cards.
  const [topUpMode, setTopUpMode] = useState<"fixed" | "any" | null>(null);
  // What the dialog offers after a payment instead of moving on to /download:
  // the next step here (a pass, a My disk set-up).
  const [topUpNext, setTopUpNext] = useState<TopUpNext | null>(null);
  // Small project pack checkout (5 Dec 2026): the dialog in pack mode. One
  // object per opening, so the dialog's config load does not repeat.
  // The starter offer (21 Dec 2026) opens the same mode with purpose "starter_offer".
  const [topUpPack, setTopUpPack] = useState<FixedCheckout | null>(null);
  // Build your workstation (offer ladder, 1 Dec 2026): the panel is open, and
  // the disk size chosen in it for the payment now in the dialog; once that
  // payment is credited, `diskNext` points the customer to the My disk card.
  const [builderOpen, setBuilderOpen] = useState(false);
  const builderDisk = useRef<number | null>(null);
  const [diskNext, setDiskNext] = useState<number | null>(null);
  // The card picked before sign-up (lib/gpu-start.ts, 10 Nov 2026): ?gpu= on the
  // payment link, or this browser's saved choice. Named in the top-up dialog;
  // after payment the customer goes to /download with it.
  const [chosenGpu, setChosenGpu] = useState<string | null>(null);
  const [blocked, setBlocked] = useState<string | null>(null);
  const card = useRateCard();
  // GPU extras (gpu-product-1110): licence statement,
  // passes. null (nothing rendered) unless the API sends them.
  const { extras: gpuExtras, reload: reloadGpuExtras } = useGpuExtras(Boolean(token));
  const chosenGpuView = (() => {
    const g = chosenGpu ? publicGpus(card).find((x) => x.slug === chosenGpu) : null;
    return g ? { name: shortGpuName(g.name), href: downloadPath(g.slug) } : null;
  })();
  // The offer in the ACCOUNT's currency: the rupee one, or the dollar one
  // ($20 = 8 hours, owner 18 Oct 2026) while the API publishes it. Shown only
  // when the wallet status says this account can still claim it -- and with
  // THIS account's own price and hours (first top-up A/B, 22 Oct 2026: an
  // intro500 account sees ₹500 = 3 hours; everyone else the standing offer).
  const introOffer = introOfferForAccount(introOfferFor(card, cur), wallet);
  // Tiles name the card each session ran on. /me/sessions has no GPU name, but
  // each settled session stores the hourly rate it was billed at, and every
  // public card has its own rate (in the account's currency), so the rate names it.
  const glance: GlanceSession[] = sessions.map((sx) => {
    const r = Number((sx as unknown as { hourly_rate_rupees_per_hour?: number | null }).hourly_rate_rupees_per_hour);
    const g = Number.isFinite(r) && r > 0
      ? publicGpus(card).find((x) => {
          const rate = cur === "USD" ? x.usd_hourly_rate : x.hourly_rate_rupees;
          return rate != null && Math.abs(rate - r) < 0.005;
        })
      : undefined;
    return { ...(sx as GlanceSession), gpu_name: g ? shortGpuName(g.name) : null };
  });

  const apply = useCallback((d: ActivityData) => {
    if (d.wallet) {
      setWallet(d.wallet);
      // The header's wallet pill reads the same status; hand it over.
      announceWallet(d.wallet);
    }
    setSessions(d.sessions);
    setPayments(d.payments);
    if (d.ledger) {
      setLedger(d.ledger);
      setLedgerMore(d.ledger.length >= d.limit && d.limit < LEDGER_MAX);
    }
    setLedgerPooled(d.pooled);
  }, []);

  /** Re-read the wallet, its history, sessions and payments in place: after a
   *  top-up, after the dialog closes, and when the tab comes back into view.
   *  No skeleton: the page stays as it is and the numbers change. */
  const refresh = useCallback(async () => {
    const t = tokenRef.current;
    if (!t) return;
    lastRefresh.current = Date.now();
    try {
      apply(await fetchActivity(t, ledgerLimit.current));
    } catch (err) {
      if (err instanceof Error && err.message === "auth_failed") {
        forgetLocalSession();
        setToken(null);
      }
    }
  }, [apply]);

  const loadMoreLedger = useCallback(async () => {
    const t = tokenRef.current;
    if (!t || loadingMore) return;
    ledgerLimit.current = Math.min(LEDGER_MAX, ledgerLimit.current + LEDGER_FIRST);
    setLoadingMore(true);
    try {
      apply(await fetchActivity(t, ledgerLimit.current));
    } catch {
      /* keep what is on screen */
    } finally {
      setLoadingMore(false);
    }
  }, [apply, loadingMore]);

  // Back on the tab (paid in another tab, used Connect, ran a CFD job): re-read,
  // at most every 10 s so switching windows quickly does not hammer the API.
  useEffect(() => {
    const onBack = () => {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - lastRefresh.current < 10_000) return;
      void refresh();
    };
    document.addEventListener("visibilitychange", onBack);
    window.addEventListener("focus", onBack);
    const timers = pendingTimers.current;
    return () => {
      document.removeEventListener("visibilitychange", onBack);
      window.removeEventListener("focus", onBack);
      timers.forEach(clearTimeout);
    };
  }, [refresh]);

  function openTopUp(
    amount: number | null,
    source: "intro_offer" | "first_topup" | "add_funds",
    mode: "fixed" | "any" | null = null,
    next: TopUpNext | null = null,
  ) {
    setTopUpNext(next);
    setTopUpMode(mode);
    setTopUpPreset(amount);
    setTopUpOpen(true);
    // Intent, not a conversion: the purchase conversion fires only when
    // /payments/verify confirms the money (top-up dialog).
    if (source !== "add_funds") {
      trackEvent("begin_checkout", {
        value: amount ?? undefined,
        currency: cur,
        location: source === "intro_offer" ? "my_activity_intro_offer" : "my_activity_first_topup",
      });
    }
  }

  // The plans' fixed-price orders are lib/plan-checkout.ts's, shared with /checkout.
  const openPlanCheckout = useCallback((plan: PlanOrder, location: string) => {
    setTopUpPack(plan.order);
    setTopUpNext({ label: "Download Connect", text: plan.ready, href: "/download" });
    setTopUpMode("fixed");
    setTopUpPreset(plan.order.price);
    setTopUpOpen(true);
    trackEvent("begin_checkout", { value: plan.order.price, currency: cur, location });
  }, [cur]);

  const openPackCheckout = useCallback(
    (o: ProjectPackOffer) => openPlanCheckout(packOrder(o), "my_activity_project_pack"),
    [openPlanCheckout],
  );

  // A GPU pass (owner, 21 Dec 2026): its own payment at the pass price, never the wallet balance.
  const openPassCheckout = useCallback(
    (o: BlockOffer, p: BlockOfferPack) => openPlanCheckout(passOrder(o, p), "my_activity_pass"),
    [openPlanCheckout],
  );

  // 28 Dec 2026 (customer 753, Ukraine): the offer was read while the new
  // account was still in rupees; the country step then made it USD, and the
  // checkout showed the stale 99 as $99. Never open a checkout for an offer in
  // another currency: re-read it instead (the card then shows the right price).
  const openStarterCheckout = useCallback(
    (o: StarterOffer) => {
      if (o.currency !== cur) {
        void reloadGpuExtras();
        return;
      }
      openPlanCheckout(starterOrder(o), "my_activity_starter_offer");
    },
    [openPlanCheckout, cur, reloadGpuExtras],
  );
  // The account's currency can change after the first read (country step):
  // re-read the offers so every price on the page is in the new currency.
  const lastCur = useRef(cur);
  useEffect(() => {
    if (lastCur.current === cur) return;
    lastCur.current = cur;
    void reloadGpuExtras();
  }, [cur, reloadGpuExtras]);

  function closeTopUp() {
    setTopUpOpen(false);
    setTopUpPack(null);
    setTopUpPreset(null);
    setTopUpMode(null);
    setTopUpNext(null);
    builderDisk.current = null;
    // Clear the deep link so a refresh does not reopen the dialog.
    if (
      typeof window !== "undefined" &&
      (window.location.hash === "#add-funds" || window.location.search.includes("topup="))
    ) {
      window.history.replaceState(null, "", window.location.pathname);
    }
    // Whatever happened in the dialog, the page re-reads the wallet.
    void refresh();
  }

  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      // #add-funds from the header's wallet chip; ?topup=1 from the end of
      // sign-up and the header's "Add ₹… · … hrs" button.
      const params = new URLSearchParams(window.location.search);
      // ?topup=first (end of sign-up / verify): open only for an account that has
      // not paid yet -- decided once the wallet loads (10 Nov 2026: a paid customer
      // landed on the recharge sheet at every sign-in).
      if (params.get("topup") === "first") setTopUpIfUnpaid(true);
      if (window.location.hash === "#add-funds" || params.get("topup") === "1") {
        // &amount= from a checkout follow-up link (/pay/<token>): preselect it.
        const preset = Number(params.get("amount"));
        const hasPreset = Number.isFinite(preset) && preset > 0 && preset <= 1_000_000;
        if (hasPreset) setTopUpPreset(preset);
        // Arriving from a builder (after sign-up, or signed in on a public
        // page): a GPU was chosen, so this is the minimal checkout step, with
        // the amount fixed when one came along and one amount field when not.
        if (params.get("topup") === "1" && cleanSlug(params.get("gpu"))) setTopUpMode(hasPreset ? "fixed" : "any");
        // &disk= from a public page's builder (8 Dec 2026): My disk was in the
        // order, so after payment point to the My disk card, as on this page.
        const diskParam = Number(params.get("disk"));
        if (params.get("topup") === "1" && Number.isInteger(diskParam) && diskParam > 0 && diskParam <= 10_000) {
          builderDisk.current = diskParam;
        }
        setTopUpOpen(true);
      }
      const gpuParam = cleanSlug(params.get("gpu"));
      if (gpuParam) {
        saveGpuChoice({ gpu: gpuParam, amount: Number(params.get("amount")) || null });
        setChosenGpu(gpuParam);
      } else if (params.get("topup")) {
        setChosenGpu(readGpuChoice()?.gpu ?? null);
      }
      // One-shot: drop the trigger from the address so a reload, a bookmark or the
      // Back button never reopens the recharge sheet after the customer has paid.
      if (params.has("topup") || params.has("amount") || params.has("studio") || params.has("gpu") || params.has("disk") || window.location.hash === "#add-funds") {
        ["topup", "amount", "studio", "gpu", "disk"].forEach((k) => params.delete(k));
        const q = params.toString();
        window.history.replaceState(window.history.state, "", window.location.pathname + (q ? `?${q}` : ""));
      }
    }
    const t = sessionMarker();
    const uRaw = localStorage.getItem("cf_customer_user");

    if (!t || !uRaw) {
      setToken(null);
      setLoading(false);
      return;
    }

    let u: UserInfo;
    try {
      u = JSON.parse(uRaw);
    } catch {
      setLoading(false);
      return;
    }

    setToken(t);
    setUser(u);

    tokenRef.current = t;

    fetchActivity(t, ledgerLimit.current)
      .then(apply)
      .catch(async (err) => {
        if (err.message === "forbidden") {
          // Keep the session. Ask the one endpoint a scoped token may call
          // whether sign-up is unfinished; only then is /verify the answer.
          try {
            const r = await apiFetch(`${API}/verification/status`);
            const st = r.ok ? await r.json() : null;
            const pending =
              st?.account_status === "pending_approval" ||
              (st && st.account_active === false && st.next_step && st.next_step !== "done");
            if (pending) {
              window.location.href = "/verify";
              return;
            }
          } catch {
            /* fall through to the message */
          }
          setBlocked(
            "Your account cannot use this page right now. Contact support@coreframecloud.com and we will sort it out.",
          );
          return;
        }
        if (err.message === "auth_failed") {
          forgetLocalSession();
          setToken(null);
        }
        // other errors: still render the page with whatever loaded
      })
      .finally(() => {
        lastRefresh.current = Date.now();
        setLoading(false);
      });
  }, [apply]);

  if (!mounted) return null;

  if (!token) {
    return (
      <main className="relative min-h-screen text-ink">
        <div className="cf-aurora" />
        <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
          <div className="cf-glass p-6 text-center sm:p-8">
            <h1 className="font-display text-2xl leading-tight font-semibold text-ink">
              Sign in to see your activity.
            </h1>
            <p className="mt-2 text-[15px] leading-6 text-ink-2">
              Your wallet, sessions and invoices live behind your account.
            </p>
            <a
              href={typeof window !== "undefined" && window.location.search ? `/login?next=${encodeURIComponent(window.location.pathname + window.location.search + window.location.hash)}` : "/login"}
              className="cf-btn-primary mt-6 w-full sm:w-auto"
            >
              Sign in
            </a>
          </div>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="relative min-h-screen text-ink">
        <div className="cf-aurora" />
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 w-48 rounded-cf bg-ink/10" />
            <div className="h-4 w-64 rounded bg-ink/10" />
            <div className="mt-8 h-32 rounded-glass bg-ink/5" />
            <div className="h-48 rounded-glass bg-ink/5" />
          </div>
        </div>
      </main>
    );
  }

  if (blocked) {
    return (
      <main className="relative min-h-screen text-ink">
        <div className="cf-aurora" />
        <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
          <div className="cf-glass p-6 sm:p-8">
            <h1 className="font-display text-2xl leading-tight font-semibold text-ink">
              Account on hold.
            </h1>
            <p className="mt-2 text-[15px] leading-6 text-ink-2">{blocked}</p>
          </div>
        </div>
      </main>
    );
  }

  // How to start: the intro offer, or "add funds to start" when the account
  // has no paid access yet. Retail only — an org's wallet is the org admin's
  // to fund.
  const toggleBuilder = () => {
    const open = !builderOpen;
    setBuilderOpen(open);
    if (open) {
      trackEvent("builder_open", { location: "my_activity" });
      setTimeout(() => document.getElementById("build")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    }
  };
  const retail = user?.customer_type !== "b2b" && user?.role !== "org_admin";
  const orgAdmin = user?.role === "org_admin";
  const unpaidRetail = retail && wallet?.paid_access === false;
  // Teams v2 (20 Oct 2026). Joining or leaving a team changes which wallet
  // pays, so it refreshes.
  const teamCard = (
        <MyTeamCard
          compact={retail}
          onTeamChanged={(t) => {
            // The cached account says which wallet layout to show; a team
            // joined here makes this a company (b2b) account with that role.
            if (t?.organization && user) {
              const next = { ...user, role: t.role ?? user.role, customer_type: "b2b" };
              setUser(next);
              rememberUser(next);
            }
            void refresh();
          }}
        />
  );
  const longDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const balance = wallet
    ? retail
      ? wallet.wallet_total_rupees ?? wallet.wallet_balance_rupees
      : wallet.wallet_balance_rupees
    : 0;
  const balanceText =
    balSym === "$"
      ? formatMoney(balance, "USD")
      : `₹${balance.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  // Offer ladder (1 Dec 2026): the open second-top-up offer, in this account's currency.
  const second =
    retail && !wallet?.intro_offer_available && wallet?.second_topup_offer?.percent &&
    (!wallet.second_topup_offer.currency || parseCurrency(wallet.second_topup_offer.currency) === cur)
      ? wallet.second_topup_offer
      : null;
  const tiers = retail && !wallet?.intro_offer_available && !unpaidRetail ? wallet?.bulk_topup_tiers ?? [] : [];
  const newYear = retail && !wallet?.intro_offer_available ? newYearFor(wallet?.new_year_offer, cur) : null;
  const lastTopup =
    payments
      .filter((p) => String(p.status).toLowerCase() === "paid" || p.paid_at)
      .sort((a, b) => Date.parse(b.paid_at ?? b.created_at) - Date.parse(a.paid_at ?? a.created_at))[0] ?? null;


  return (
    <main className="relative min-h-screen text-ink">
      <div className="cf-aurora" />
      <div className="mx-auto max-w-[1240px] space-y-4 px-4 pt-5 pb-8 sm:px-6 sm:pt-6 sm:pb-10">

        {/* Header */}
        <header className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h1 className="font-heading text-[clamp(24px,2.6vw,30px)] leading-[1.15] font-medium tracking-[-0.015em] break-words text-ink">
            {user?.full_name ? `Hi, ${user.full_name.split(" ")[0]}.` : "Your account."}
          </h1>
          <p className="text-[13px] font-semibold tracking-[0.1em] text-ink-3 uppercase">My activity</p>
        </header>

        {/* Pay first, confirm the email later: one quiet line until it is confirmed. */}
        {user && user.email_verified === false ? <ConfirmEmailNote email={user.email} /> : null}

        {/* 1. First screen (owner, 1 Dec 2026: no empty boxes; 8 Dec 2026: simple
            tiles, less white space, buying in the first screen). Three tiles in
            a row: the wallet, Launch in Connect with the connection check folded
            in, and the session / month glance. The passes and the pack follow
            straight after, before My disk and everything else. */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,0.72fr)]">
          <div className="flex min-w-0 flex-col gap-4">
          <section id="add-funds" className={`cf-glass scroll-mt-24 flex flex-col p-4 sm:p-5 ${retail ? "flex-1" : ""}`} aria-labelledby="wallet-heading" data-cf-section="wallet">
            <h2 id="wallet-heading" className="text-[13px] font-semibold tracking-[0.08em] text-ink-2 uppercase">
              {orgAdmin ? "Organisation wallet" : retail ? "Wallet" : "Team wallet"}
            </h2>
            <p className="mt-1.5 font-display text-[clamp(32px,3.2vw,40px)] leading-none font-bold tracking-[-0.01em] tabular-nums text-ink">
              {balanceText}
            </p>
            <ul className="mt-3 space-y-1 text-[13.5px] leading-5 tabular-nums text-ink-2">
              {retail && (wallet?.gpu_only_bonus_rupees ?? 0) > 0 ? (
                <li>
                  Includes {formatRupees(wallet!.gpu_only_bonus_rupees!, cur)} bonus for GPU time
                  {wallet!.gpu_only_bonus_expires_at ? `, until ${longDate(wallet!.gpu_only_bonus_expires_at)}` : ""}
                </li>
              ) : null}
              {retail && (wallet?.studio_only_rupees ?? 0) > 0 ? (
                <li>Includes {formatRupees(wallet!.studio_only_rupees!, cur)} Studio-only credit</li>
              ) : null}
              {(wallet?.trial_minutes_remaining ?? 0) > 0 ? (
                <li>
                  Plus {wallet!.trial_minutes_remaining} earlier-granted GPU minutes
                  {wallet!.trial_expires_at ? `, until ${formatDate(wallet!.trial_expires_at)}` : ""}
                </li>
              ) : null}
              {retail && wallet?.next_expiry ? (
                <li>
                  {formatRupees(wallet.next_expiry.amount_rupees, cur)} expires on {longDate(wallet.next_expiry.expires_at)}
                </li>
              ) : null}
              {retail && lastTopup ? (
                <li>
                  Last top-up {formatRupees(lastTopup.amount_rupees, cur)} · {longDate(lastTopup.paid_at ?? lastTopup.created_at)}
                  {lastTopup.invoice_id ? (
                    <>
                      {" · "}
                      <button type="button" onClick={() => void openInvoice(lastTopup.invoice_id!)} className="font-medium text-blue underline-offset-4 hover:underline">
                        Invoice
                      </button>
                    </>
                  ) : null}
                </li>
              ) : null}
              {orgAdmin ? <li>Shared across your organisation</li> : null}
              {!retail && !orgAdmin ? <li>Paid by your team · managed by your admin</li> : null}
            </ul>

            {second ? (
              <p className="mt-4 flex items-start gap-2 rounded-[12px] border border-rule bg-paper px-3 py-2.5 text-[13.5px] leading-5 text-ink">
                <span aria-hidden="true" className="mt-1.5 h-2 w-2 flex-none rounded-full bg-hl ring-2 ring-hl/40" />
                <span>
                  <b className="font-semibold">{second.percent}% extra</b> on your next top-up
                  {second.cap ? `, up to ${formatRupees(second.cap, cur)}` : ""}
                  {second.ends_at ? `, until ${longDate(second.ends_at)}` : ""}.
                </span>
              </p>
            ) : null}

            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {retail ? (
                <>
                  <button type="button" onClick={() => openTopUp(null, unpaidRetail ? "first_topup" : "add_funds")} className="cf-btn-primary w-full sm:w-auto" data-cf-cta="my_activity_add_funds">
                    Add funds
                  </button>
                  <button
                    type="button"
                    aria-expanded={builderOpen}
                    aria-controls="build"
                    onClick={toggleBuilder}
                    className="cf-btn-secondary w-full sm:w-auto"
                    data-cf-cta="my_activity_builder"
                  >
                    {builderOpen ? "Hide the builder" : "Build your workstation"}
                  </button>
                </>
              ) : orgAdmin ? (
                <a href="/org-admin" className="cf-btn-primary w-full sm:w-auto">Org portal</a>
              ) : null}
            </div>

            {newYear ? (
              <NewYearOfferNote
                offer={newYear}
                currency={cur}
                onPick={(v) => openTopUp(v, "add_funds")}
                className="mt-4"
              />
            ) : null}
            {tiers.length > 0 ? (
              <div className={newYear ? "pt-4" : "mt-auto pt-4"}>
                <p className="mb-1.5 text-[13.5px] font-semibold text-ink">Top up more, get more GPU credit</p>
                <BonusLadder tiers={tiers} currency={cur} onPick={(v) => openTopUp(v, "add_funds")} compact />
                {second ? (
                  <p className="mt-1.5 text-[12.5px] leading-5 text-ink-3">The larger of this and your {second.percent}% applies.</p>
                ) : null}
              </div>
            ) : null}
            {retail ? (
              <p className={`${tiers.length > 0 ? "mt-1.5" : "mt-auto pt-4"} text-[12.5px] leading-5 text-ink-3`}>
                {cur === "USD" ? "Card, in US dollars · no GST · invoice with every top-up" : "Card, UPI or netbanking · GST invoice with every top-up"}
              </p>
            ) : null}
          </section>
          {/* A team member: who pays sits right under the wallet it explains. */}
          {retail ? null : <div className="flex flex-1 flex-col [&>*]:flex-1">{teamCard}</div>}
          </div>

          <section className="cf-glass flex min-w-0 flex-col p-4 sm:p-5" aria-labelledby="launch-heading" data-cf-section="launch">
            <h2 id="launch-heading" className="font-heading text-[20px] leading-7 font-medium text-ink">Launch in Connect</h2>
            <p className="mt-1 text-[14px] leading-6 text-ink-2">
              Install the Coreframe Cloud Connect app once, sign in, launch.{" "}
              <a href="/how-to-use" className="font-medium whitespace-nowrap text-blue underline-offset-4 hover:underline">How it works</a>
            </p>
            <TutorialThumb className="mt-3" />
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <Link href="/download" className="cf-btn-dl w-full gap-2 whitespace-nowrap px-6 sm:w-auto" data-cf-cta="my_activity_download"
                aria-label="Download Coreframe Cloud Connect">
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
                  <path d="M10 2a1 1 0 0 1 1 1v8.586l2.293-2.293a1 1 0 1 1 1.414 1.414l-4 4a1 1 0 0 1-1.414 0l-4-4a1 1 0 1 1 1.414-1.414L9 11.586V3a1 1 0 0 1 1-1Z" />
                  <path d="M3 15a1 1 0 0 1 1 1v1h12v-1a1 1 0 1 1 2 0v1a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1a1 1 0 0 1 1-1Z" />
                </svg>
                {/* Short label on one line (owner, 23 Dec 2026: the two-line yellow pill looked odd).
                    The paragraph above already names the app. */}
                Download Connect
              </Link>
            </div>
            {/* The connection check, folded in (owner, 1 Dec 2026: no tall second card). */}
            <div className="min-h-3 flex-1" aria-hidden="true" />
            <ConnectionCheck inIndia={(wallet?.country_code ?? "IN").toUpperCase() === "IN"} embedded />
          </section>

          <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-1 [&>*]:h-full">
            <NowTile sessions={glance} currency={cur} />
            <MonthTile sessions={glance} currency={cur} />
          </div>
        </div>

        {/* 2. Buy (owner, 8 Dec 2026: "the packs are shoved down, who will
            scroll down and buy?"): the Small project pack and the passes as
            one row of tiles, straight under the wallet. An only child (no
            pack for this account) spans the row. */}
        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,2.75fr)] [&>*:only-child]:col-span-full">
        {/* Starter offer (21 Dec 2026) and Small project pack (5 Dec 2026): each only for an account
            that may buy it, or has one. Stacked in the first tile column; no column at all when
            neither shows, so the passes still span the row. */}
        {gpuExtras?.starter_offer || gpuExtras?.project_pack ? (
        <div className="flex min-w-0 flex-col gap-4 [&>*]:flex-1">
        <StarterOfferCard
          offer={gpuExtras?.starter_offer}
          onBuy={openStarterCheckout}
          onChanged={() => {
            void reloadGpuExtras();
            void refresh();
          }}
          onTopUp={(amount, resume) =>
            openTopUp(amount, "add_funds", "fixed", {
              label: "Keep my disk",
              text: "Your wallet is topped up. Next, keep your Warm-up disk.",
              onClick: () => {
                closeTopUp();
                resume();
              },
            })
          }
        />

        {/* Small project pack (5 Dec 2026): only for an account that may buy it, or has one. */}
        <ProjectPackCard
          pack={gpuExtras?.project_pack}
          onBuy={openPackCheckout}
          onChanged={() => {
            void reloadGpuExtras();
            void refresh();
          }}
          onTopUp={(amount, resume) =>
            openTopUp(amount, "add_funds", "fixed", {
              label: "Keep your project",
              text: "Your wallet is topped up. Next, keep your project.",
              onClick: () => {
                closeTopUp();
                resume();
              },
            })
          }
        />
        </div>
        ) : null}

        {/* Passes (offer ladder): one GPU picker, three packs. Each has its
            own checkout (owner, 21 Dec 2026), never the wallet balance. */}
        <PassesCard bookings={gpuExtras?.block_bookings} currency={gpuExtras?.currency} onBuyPass={openPassCheckout} />

        </div>

        {builderOpen && retail ? (
          <section id="build" className="cf-glass scroll-mt-20 p-5 sm:p-6" aria-label="Build your workstation">
            <BuildWorkstationPanel
              card={card}
              currency={cur}
              wallet={wallet}
              introOffer={introOffer}
              onPay={(r) => {
                builderDisk.current = r.diskGb;
                openTopUp(
                  r.amount > 0 ? r.amount : null,
                  "add_funds",
                  r.amount > 0 ? "fixed" : "any",
                  r.diskGb
                    ? {
                        label: "Set up My disk",
                        text: `Next, set up your ${r.diskGb} GB My disk. Its first month comes from your wallet.`,
                        onClick: () => {
                          closeTopUp();
                          setTimeout(() => document.getElementById("my-disk")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
                        },
                      }
                    : null,
                );
              }}
              layout={{ reel: { where: "my_activity_builder" } }}
            />
            {/* Not sure how many hours? (owner, 5 Dec 2026): the plan cards just below. */}
            <PlansNudge
              plans={curatedPlans(card, cur).filter((p) => p.key !== "project_pack" || Boolean(gpuExtras?.project_pack))}
              hrefFor={(p) => (p.key === "project_pack" ? "#project-pack" : "#passes")}
              allHref="#passes"
              where="my_activity_builder"
              className="mt-4"
            />
          </section>
        ) : null}
        {diskNext ? (
          <div className="cf-glass-inset flex flex-wrap items-center justify-between gap-3 border-l-2! border-l-blue! px-4 py-3">
            <p className="text-sm leading-6 text-ink">
              Paid. Next, set up your {diskNext} GB My disk below; its first month comes from your wallet.
            </p>
            <a href="#my-disk" className="cf-btn-primary">Set up My disk</a>
          </div>
        ) : null}

        {/* 3. My disk: the customer's own Windows. Paid from the wallet, so a
            change here re-reads the balance and the ledger. Renders nothing
            while the API has the feature switched off. */}
        <PersistentWorkstationCard
          onChanged={() => {
            setDiskNext(null);
            void refresh();
          }}
        />


        {/* 4. Activity and invoices: ONE list (owner, 16 Oct 2026; see
            activity-list.tsx), with the files on N: and the licence note beside it. */}
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          <div id="activity" className="min-w-0 scroll-mt-24">
            <ActivityList
              ledger={ledger}
              sessions={sessions}
              payments={payments}
              pooled={ledgerPooled}
              currency={cur}
              moreOnServer={ledgerMore}
              loadingMore={loadingMore}
              onLoadMore={loadMoreLedger}
              onOpenInvoice={openInvoice}
            />
          </div>

          {/* 5. Account, under the activity so the page reads as one
              dashboard with no empty space beside the side column (owner,
              8 Dec 2026): team (for a retail account; a team member sees it
              under the wallet, since it says who pays), then mobile and
              sign-in security side by side, all small. */}
          {retail ? teamCard : null}
          <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2">
            <MobileNumberCard />
            <SignInSecurity />
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <FilesCard wallet={wallet} />
          {/* Software and licences: reference text, small (owner, 1 Dec 2026). */}
          <LicenceCard licence={gpuExtras?.licence} />
        </div>
        </div>
      </div>

      <TopUpDialog
        open={topUpOpen}
        onClose={closeTopUp}
        onCredited={() => {
          // Paid from the builder with My disk in it: point to the My disk card.
          if (builderDisk.current) {
            setDiskNext(builderDisk.current);
            setBuilderOpen(false);
          }
          // A card chosen before sign-up: the dialog itself moves on to
          // Connect for it (forGpu), after its "Payment received" moment.
          if (chosenGpu) clearGpuChoice();
          // A pack may have been bought here or chosen in the window itself.
          void reloadGpuExtras();
          // The verify response's balance is the GPU mirror, not the whole
          // wallet the card shows (wallet_total_rupees), so it is not written
          // into the card. Flip the onboarding flags now, then re-read.
          setWallet((w) =>
            w
              ? {
                  ...w,
                  paid_access: w.paid_access === undefined ? undefined : true,
                  intro_offer_available: false,
                }
              : w,
          );
          void refresh();
        }}
        onPending={() => {
          // Paid, not credited yet: the webhook usually lands within a minute.
          pendingTimers.current.forEach(clearTimeout);
          pendingTimers.current = [10_000, 30_000, 90_000].map((ms) =>
            setTimeout(() => void refresh(), ms),
          );
        }}
        user={user}
        minTopupNow={wallet?.min_topup_rupees_now ?? null}
        introOffer={wallet?.intro_offer_available ? introOffer : null}
        isFirstTopup={wallet?.intro_offer_available === true}
        presetAmount={topUpPreset ?? (wallet?.intro_offer_available ? introOffer?.price ?? null : null)}
        defaultCountry={wallet?.country_code ?? null}
        bulkTiers={wallet?.bulk_topup_tiers ?? null}
        walletCurrency={wallet?.wallet_currency ?? null}
        forGpu={chosenGpuView}
        checkout={topUpMode}
        next={topUpNext}
        pack={topUpPack}
      />
    </main>
  );
}
