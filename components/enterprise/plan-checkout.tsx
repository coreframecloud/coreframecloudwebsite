"use client";

/**
 * "Create team and pay" in the /enterprise Configure sheet (3 Dec 2026).
 *
 * Shown only when the control plane says self-serve team plans are on
 * (GET /me/team/plan-checkout -> enabled; env TEAM_PLAN_SELF_SERVE). Off, or
 * on any error reading it, the sheet keeps "Request this plan".
 *
 * Every number comes from the API in the ACCOUNT's currency (the team wallet's),
 * never worked out here:
 *   - no team yet: a team name (GSTIN optional) and "Create team and pay";
 *     the API turns the buyer's own workspace into the team, with them as
 *     admin and the team wallet's owner;
 *   - the fee and the team wallet balance;
 *   - a short wallet: POST answers 402 with the shortfall and takes nothing;
 *     the EXISTING top-up dialog (components/wallet/top-up-dialog.tsx, the
 *     pay-builder's Razorpay flow) opens for the shortfall, and once the
 *     payment is credited the same POST starts the plan.
 * POST is idempotent on the server (one charge per team and month; a repeat
 * after success answers "already"), and the button is disabled while a call
 * is in flight, so a double click never pays twice.
 */

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import TopUpDialog, { type BulkTier } from "@/components/wallet/top-up-dialog";
import { API_BASE } from "@/lib/api-base";
import { apiFetch, cachedUser } from "@/lib/session";
import { errorCode, errorText, jsonBody, readJson, teamApi } from "@/lib/team";
import { formatMoney, parseCurrency, type Currency } from "@/lib/money";
import { trackEvent } from "@/lib/analytics";

export type CheckoutQuote = {
  enabled: boolean;
  team?: { name: string; gstin?: string | null } | null;
  can_buy?: boolean;
  reason?: string | null;
  message?: string | null;
  currency?: string;
  monthly_fee?: number;
  wallet_balance?: number | null;
  shortfall?: number | null;
  plan_name?: string;
  gpu_name?: string;
};

type Started = { team_plan?: { paid_through?: string | null } | null; already?: boolean };

type Wallet = {
  min_topup_rupees_now?: number | null;
  intro_offer_available?: boolean;
  country_code?: string | null;
  bulk_topup_tiers?: BulkTier[] | null;
  wallet_currency?: string | null;
};

const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** The live checkout state for one plan + GPU while the sheet is open and the visitor is signed in. */
export function usePlanCheckout(active: boolean, planCode: string, gpuSlug: string | null) {
  const [quote, setQuote] = useState<CheckoutQuote | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!active || !gpuSlug) return;
    let live = true;
    const qs = `plan_code=${encodeURIComponent(planCode)}&gpu_slug=${encodeURIComponent(gpuSlug)}`;
    teamApi(`/me/team/plan-checkout?${qs}`, { cache: "no-store" })
      .then(async (r) => {
        if (!live) return;
        setQuote(r.ok ? ((await r.json()) as CheckoutQuote) : { enabled: false });
      })
      .catch(() => live && setQuote({ enabled: false }));
    return () => {
      live = false;
    };
  }, [active, planCode, gpuSlug, tick]);
  return { quote, refresh: () => setTick((t) => t + 1) };
}

function dateText(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function PlanCheckout({
  quote,
  refresh,
  planCode,
  gpuSlug,
  fallback,
  onTopUpOpen,
}: {
  quote: CheckoutQuote;
  refresh: () => void;
  planCode: string;
  gpuSlug: string;
  /** "Request this plan", for whoever cannot buy here. */
  fallback: ReactNode;
  /** The sheet ignores Escape while the payment dialog is on top of it. */
  onTopUpOpen: (open: boolean) => void;
}) {
  const cur: Currency = parseCurrency(quote.currency) ?? "INR";
  const m = (v: number) => formatMoney(v, cur);
  const [name, setName] = useState("");
  const [gstin, setGstin] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [gstError, setGstError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [started, setStarted] = useState<Started | null>(null);
  const [topUp, setTopUp] = useState<number | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [waiting, setWaiting] = useState(false);

  useEffect(() => onTopUpOpen(topUp !== null), [topUp, onTopUpOpen]);

  const fee = quote.monthly_fee ?? 0;
  const needTeam = !quote.team;
  const usd = cur === "USD";

  async function openTopUp(shortfall: number) {
    try {
      const r = await apiFetch(`${API_BASE}/me/wallet`, { cache: "no-store" });
      setWallet(r.ok ? ((await r.json()) as Wallet) : null);
    } catch {
      setWallet(null);
    }
    // Whole rupees up; cents up for dollars. The dialog raises it to the account's minimum if lower.
    setTopUp(usd ? Math.ceil(shortfall * 100) / 100 : Math.ceil(shortfall));
  }

  async function pay() {
    if (busy) return;
    setError(null);
    if (needTeam) {
      const n = name.trim().replace(/\s+/g, " ");
      const g = gstin.trim().toUpperCase();
      const badName = n.length < 2 ? "Enter your team or company name." : null;
      const badGst = g && !GSTIN_RE.test(g) ? "Check the GSTIN: 15 characters, like 29ABCDE1234F1Z5." : null;
      setNameError(badName);
      setGstError(badGst);
      if (badName || badGst) return;
    }
    setBusy(true);
    trackEvent("enterprise_click", { location: "plan_checkout_pay", plan: planCode, gpu: gpuSlug });
    try {
      const r = await teamApi(
        "/me/team/plan-checkout",
        jsonBody("POST", {
          plan_code: planCode,
          gpu_slug: gpuSlug,
          team_name: needTeam ? name.trim() : undefined,
          gstin: needTeam && !usd && gstin.trim() ? gstin.trim().toUpperCase() : undefined,
        }),
      );
      const body = await readJson(r);
      if (r.ok) {
        setStarted(body as Started);
        setWaiting(false);
        trackEvent("enterprise_click", { location: "plan_checkout_started", plan: planCode, gpu: gpuSlug });
        return;
      }
      if (r.status === 402 && errorCode(body) === "insufficient_balance") {
        const short = Number((body as { detail?: { shortfall?: number } }).detail?.shortfall ?? 0);
        refresh(); // a team created on the way now shows as the team
        if (short > 0) await openTopUp(short);
        return;
      }
      setError(errorText(body, "We couldn't start the plan. Please try again."));
      refresh();
    } catch {
      setError("We couldn't reach Coreframe. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (started) {
    const through = dateText(started.team_plan?.paid_through);
    return (
      <div role="status" className="mt-5 rounded-2xl bg-tint-blue px-4 py-4 text-[14px] leading-6 text-ink">
        <p className="font-semibold">Your {quote.plan_name ?? "team"} plan is on.</p>
        <p className="mt-1 text-ink-2">
          {started.already ? "It was already paid for; nothing more was taken." : `${m(fee)} was taken from your team wallet.`}
          {through ? ` Paid through ${through}; it renews from the team wallet the day before.` : ""}
        </p>
        <a href="/org-admin" className="cf-btn-primary mt-4 w-full">
          Invite your team
        </a>
      </div>
    );
  }

  if (!quote.can_buy) {
    return (
      <div className="mt-5">
        {quote.message ? <p className="rounded-2xl bg-paper px-4 py-3 text-[14px] leading-6 text-ink">{quote.message}</p> : null}
        {quote.reason === "already_on_plan" ? (
          <a href="/org-admin" className="cf-btn-secondary mt-3 w-full">
            Open your team
          </a>
        ) : quote.reason === "account_not_active" ? (
          <a href="/verify" className="cf-btn-primary mt-3 w-full">
            Finish setting up
          </a>
        ) : (
          fallback
        )}
      </div>
    );
  }

  const balance = quote.wallet_balance ?? 0;
  const shortfall = quote.shortfall ?? 0;
  const fieldCls =
    "h-11 w-full rounded-cf border border-rule bg-paper px-3 text-base text-ink outline-none transition-colors focus:border-blue md:text-sm";
  const labelCls = "block text-sm leading-5 font-medium text-ink";

  return (
    <div className="mt-5">
      {needTeam ? (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label htmlFor={`team-name-${planCode}`} className={labelCls}>
              Team or company name
            </label>
            <div>
              <input
                id={`team-name-${planCode}`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="organization"
                maxLength={120}
                aria-invalid={Boolean(nameError)}
                aria-describedby={nameError ? `team-name-${planCode}-err` : undefined}
                className={fieldCls}
              />
              {nameError ? (
                <p id={`team-name-${planCode}-err`} className="mt-1 text-[13px] leading-5 text-red-700">
                  {nameError}
                </p>
              ) : null}
            </div>
          </div>
          {!usd ? (
            <div className="flex flex-col gap-2">
              <label htmlFor={`team-gstin-${planCode}`} className={labelCls}>
                GSTIN <span className="font-normal text-ink-3">(optional)</span>
              </label>
              <div>
                <input
                  id={`team-gstin-${planCode}`}
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  maxLength={15}
                  autoCapitalize="characters"
                  spellCheck={false}
                  aria-invalid={Boolean(gstError)}
                  aria-describedby={`team-gstin-${planCode}-help`}
                  className={`${fieldCls} font-mono uppercase tabular-nums`}
                />
                <p id={`team-gstin-${planCode}-help`} className={`mt-1 text-[13px] leading-5 ${gstError ? "text-red-700" : "text-ink-2"}`}>
                  {gstError ?? "For GST invoices. You can add it later."}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <p className="text-[14px] leading-6 text-ink-2">
          For <span className="font-medium text-ink">{quote.team?.name}</span>
        </p>
      )}

      <dl className={`${needTeam ? "mt-6" : "mt-2"} space-y-2 text-[14px]`}>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-ink-2">Team wallet</dt>
          <dd className="font-medium tabular-nums">{m(balance)}</dd>
        </div>
        {shortfall > 0 ? (
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-ink-2">To add before the plan starts</dt>
            <dd className="font-semibold tabular-nums">{m(shortfall)}</dd>
          </div>
        ) : null}
      </dl>

      <button
        type="button"
        disabled={busy}
        aria-busy={busy}
        onClick={pay}
        className="cf-btn-primary mt-6 w-full !bg-hl !text-hl-ink hover:brightness-95 disabled:opacity-60"
      >
        {busy
          ? "Working…"
          : waiting
            ? "Start plan"
            : `${needTeam ? "Create team and pay" : "Pay"} ${m(fee)}`}
      </button>
      <p className="mt-2 text-[13px] leading-5 text-ink-2">
        {waiting
          ? "Your payment is on its way to the team wallet. Press Start plan once it shows."
          : shortfall > 0
            ? `Your team wallet is ${m(shortfall)} short. You add that next, then ${m(fee)} is taken for the first month.`
            : `${m(fee)} is taken from the team wallet now, then each month the day before it starts.`}
      </p>
      {error ? (
        <p role="alert" className="mt-1 text-[13px] leading-5 text-red-700">
          {error}
        </p>
      ) : null}

      {topUp !== null
        ? createPortal(
            <TopUpDialog
              open
              onClose={() => setTopUp(null)}
              onCredited={() => {
                setTopUp(null);
                void pay();
              }}
              onPending={() => setWaiting(true)}
              user={(cachedUser() as { full_name?: string; email?: string; id?: string; phone_number?: string | null } | null) ?? null}
              minTopupNow={wallet?.min_topup_rupees_now ?? null}
              introOffer={null}
              isFirstTopup={wallet?.intro_offer_available === true}
              presetAmount={topUp}
              checkout="fixed"
              defaultCountry={wallet?.country_code ?? null}
              bulkTiers={wallet?.bulk_topup_tiers ?? null}
              walletCurrency={wallet?.wallet_currency ?? null}
              next={{ label: "Start my plan", text: "Payment received. Starting your plan…", onClick: () => setTopUp(null) }}
            />,
            document.body,
          )
        : null}
    </div>
  );
}
