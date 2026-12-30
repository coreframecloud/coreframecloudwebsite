"use client";

/**
 * Wallet top-up, on the website.
 *
 * The Add Funds card here said "online recharge is coming soon" and offered a
 * mailto link — not because a flag was off, but because the web wallet was
 * never wired to the payment endpoints that the API and the Connect client
 * have had all along. This is that wiring.
 *
 * The flow is Razorpay's standard three steps, and every one of them is on the
 * server for a reason:
 *
 *   1. GET  /payments/config      -> is recharge configured, and the PUBLIC key
 *   2. POST /payments/create-order-> our order + topup row, amount decided server-side
 *   3. POST /payments/verify      -> signature checked, wallet credited, invoice raised
 *
 * The client never decides what to charge or whether a payment succeeded. It
 * hands Razorpay an order the server created and hands the result back for the
 * server to verify against its own secret.
 *
 * Billing COUNTRY is mandatory, and for India so is the STATE: the state code
 * decides CGST+SGST versus IGST on the tax invoice this payment raises, and an
 * invoice taxed wrongly can only be corrected by credit note. The PIN code is
 * optional (owner, 16 Oct 2026): it decides no tax, the API has always taken
 * it as optional, and the invoice omits it cleanly; if one is typed it must be
 * six digits. The list is
 * fetched from /public/gst-states rather than hardcoded, so three clients
 * cannot drift. Any other country is sent as GST state code 96 ("Outside
 * India (Foreign Country)") with a free-form postal code; per the owner
 * (10 Oct 2026) that is an export of services under LUT, so no GST is charged
 * on the same rupee amount.
 *
 * Paid-first onboarding (10 Oct 2026): the first top-up has a higher minimum
 * (`min_topup_rupees_now` from the wallet status) and may carry the intro
 * offer, badged on its preset with numbers from the rate card.
 *
 * Two currencies (owner, 15 Oct 2026). The ACCOUNT's currency, from
 * /payments/config, decides everything here -- never the visitor's IP. INR is
 * India (GST included); USD is every other billing country (no GST, export of
 * services; the address is always state 96 in the account's country, so no
 * Indian states are offered; the intro offer is the dollar
 * one, $20 = 8 hours, owner 18 Oct 2026, only while the API publishes it and
 * reports this account can still claim it). An account
 * with no country yet (`country_required`) chooses it FIRST, which fixes the
 * currency for good (POST /verification/location). The order carries `amount`
 * and `currency`; the server refuses a mismatch with 409 currency_mismatch.
 * Every legacy `*_rupees` field is in the account's currency.
 */

import { isPhoneOrTablet } from "@/lib/device";
import { apiFetch, sessionMarker } from "@/lib/session";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { trackCheckoutStarted, trackConversion, trackPaymentAttempt } from "@/lib/analytics";
import { flush as flushWebEvents, track as trackWebEvent } from "@/lib/web-events";
import { type IntroOffer } from "@/lib/rate-card";
import { forgetCoupon, rememberedCoupon } from "@/lib/coupon";
import { useRateCard } from "@/lib/use-rate-card";
import { formatMoney, parseCurrency, usdRates, type Currency } from "@/lib/money";
import {
  COUNTRIES,
  FOREIGN_STATE_CODE,
  INDIA,
  countryByIso,
  fetchCountries,
  fetchIpCountry,
  ipMismatchMessage,
  withBundledCountries,
  type Country,
  fetchIndianGstStates,
  type GstState,
} from "@/lib/validation";
import { API_BASE } from "@/lib/api-base";
import {
  bonusMoney,
  bulkBonusFor,
  tierMin,
  type BulkTier,
} from "@/components/wallet/bonus-ladder";
import Link from "next/link";
import { GstInvoiceFields } from "@/components/wallet/gst-invoice-fields";
import { FlowProgress } from "@/components/flow/flow-progress";
import { confettiBurst } from "@/lib/confetti";
import { RollingNumber } from "@/components/ui/rolling-number";
import { PACK_NAME, packAdobe, packCards, packHoursLine, packOnCard, packSummary, type ProjectPackOffer } from "@/lib/project-pack";
import { PackIncluded } from "@/components/pricing/pack-included";
import { cameFromAd } from "@/lib/attribution";
import { starterBuyable, starterLimitedLine, starterSummary, WARM_UP_NAME, type StarterOffer } from "@/lib/starter-offer";
import { NewYearOfferNote } from "@/components/wallet/new-year-offer";
import { newYearBonusFor, newYearFor, type NewYearOffer } from "@/lib/new-year-offer";
import { useExit } from "@/lib/use-exit";
import { WhatStoppedYou } from "@/components/wallet/what-stopped-you";
import { AfterPayName } from "@/components/wallet/after-pay-name";
import { ExplainerVideo } from "@/components/video/explainer-video";

/** "NVIDIA GeForce RTX 5070 12 GB" -> "RTX 5070": short enough for a chip. */
function shortGpu(name: string): string {
  return (name || "").replace(/^NVIDIA\s+/i, "").replace(/^GeForce\s+/i, "").replace(/\s+\d+\s*GB$/i, "").trim() || name;
}

export { bulkBonusFor, type BulkTier };

const API = API_BASE;
/** GST state code for Karnataka: India consumers' default place of supply. */
const DEFAULT_IN_STATE = "29";

type PaymentsConfig = {
  enabled: boolean;
  key_id: string | null;
  /** In the ACCOUNT's currency, whatever the name says. */
  min_topup_rupees: number;
  max_topup_rupees: number;
  min_topup_rupees_now?: number | null;
  // 15 Oct 2026; absent on an older control plane, which is INR-only.
  currency?: string | null;
  country_required?: boolean;
  /** The account's saved GST state, when it has one (onboarding.default_billing_state_code). */
  default_billing_state_code?: string | null;
  min_topup?: number | null;
  max_topup?: number | null;
  min_topup_now?: number | null;
  /** The bonus ladder in the account's currency, straight from the server
   *  (topup_bonus.public_tiers); empty when the bonus is switched off. */
  bulk_topup_tiers?: BulkTier[] | null;
  /** First top-up bonus as a percent of the amount, capped (23 Nov 2026). */
  intro_offer_bonus_percent_now?: number | null;
  intro_offer_bonus_cap_now?: number | null;
  /** Offer ladder (1 Dec 2026): open second-top-up offer, else null. The server credits the larger
   *  of this and the bulk bonus, never both. */
  second_topup_offer?: { percent: number; cap: number; currency: string; ends_at: string } | null;
  /** "Hello 2027" New Year bonus (21 Dec 2026): sent only to an eligible account inside the window.
   *  The server credits the largest of this, the second-top-up offer and the bulk bonus. */
  new_year_offer?: NewYearOffer | null;
  /** Coupon code attached to this account (5 Dec 2026: NASA India students), else null. */
  coupon?: { code: string; active: boolean; valid_until: string | null; first_percent: number; first_cap: number;
             second_percent: number; second_cap: number } | null;
};

// Razorpay attaches itself to window; typed loosely because we only ever call
// one constructor on it.
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on?: (event: string, handler: (resp: unknown) => void) => void;
    };
  }
}

function loadRazorpay(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    // 29 Dec 2026: a script that never answers (blocked in the visitor's country) used to leave the
    // button on "Opening payment…" for good. Give up after 20 s and say so.
    const t = window.setTimeout(() => resolve(false), 20000);
    s.onload = () => { window.clearTimeout(t); resolve(true); };
    s.onerror = () => { window.clearTimeout(t); resolve(false); };
    document.body.appendChild(s);
  });
}

// The words when Razorpay's window never appears (owner 29 Dec 2026: a customer in Pakistan sat on a
// frozen "Opening payment…" through five orders with 0 attempts).
const WINDOW_FAILED =
  "The payment window didn't open, and you weren't charged. Payments from some countries aren't supported yet. Write to support@coreframecloud.com and we'll help.";

const PRESET_LADDER = [500, 1000, 2000, 5000, 10000, 20000];
const PRESET_LADDER_USD = [20, 50, 100, 200, 500, 1000];
// Four amount cards plus "Other" (owner, 5 Nov 2026: one row of cards, the
// bonus on the cards, no separate tiles), so the row fits one line.
const MAX_PRESETS = 4;

/** The amount cards: the customer's floor, every bonus tier in range (so each
 *  tier is one tap away and carries its "+₹500"), then the usual ladder until
 *  there are four. */
/** The amounts the preset cards must include. During "Hello 2027" (21 Dec 2026) its two tiers, then any
 *  bulk tier above them (so a 4-card row reads ₹2,000 / ₹5,000 / ₹10,000 next to the minimum). */
function newYearPresetMins(bulkMins: number[], offer: NewYearOffer | null): number[] {
  if (!offer) return bulkMins;
  const ny = offer.tiers.map((t) => t.min);
  const top = Math.max(...ny);
  return [...ny, ...bulkMins.filter((m) => m > top)];
}

function presetAmounts(floor: number, max: number, ladder: number[], tierMins: number[]): number[] {
  const inRange = (p: number) => p > floor && p <= max;
  const out = new Set<number>([floor, ...tierMins.filter(inRange)]);
  for (const p of ladder.filter(inRange)) {
    if (out.size >= MAX_PRESETS) break;
    out.add(p);
  }
  return [...out].sort((a, b) => a - b).slice(0, MAX_PRESETS);
}

/**
 * A fixed-price checkout in the dialog: the Small project pack (5 Dec 2026,
 * purpose "project_pack", the default) or the starter offer (21 Dec 2026,
 * purpose "starter_offer") or a GPU pass (21 Dec 2026, purpose "gpu_pass":
 * profile_slug + pack_key). The order is the item at its own price, not a
 * open amount: no bonus, no code, no minimum; the API checks the price and
 * that the account may buy it.
 */
export type FixedCheckout = {
  price: number;
  label: string;
  summary: string;
  profile_slug?: string | null;
  purpose?: "project_pack" | "starter_offer" | "gpu_pass";
  /** gpu_pass only: the pass key (steady / pro / studio). */
  pack_key?: string | null;
};

export default function TopUpDialog({
  open,
  onClose: closeNow,
  onCredited,
  onPending,
  user,
  minTopupNow,
  introOffer,
  presetAmount,
  defaultCountry,
  isFirstTopup,
  bulkTiers,
  walletCurrency,
  forGpu,
  checkout = null,
  next = null,
  pack: packProp = null,
}: {
  /**
   * The Small project pack (5 Dec 2026): the order is the pack at its own
   * price (purpose "project_pack"), not a free amount. No bonus, no code, no
   * minimum: the API checks the price and that the account may buy it.
   */
  pack?: FixedCheckout | null;
  /**
   * After a successful payment (owner, 1 Dec 2026): a short confetti burst,
   * "Payment received", then the download page after ~2 s (the button works
   * at once). When the payment was for something whose next step is on the
   * page that opened the dialog (a pass, a My disk set-up), pass `next`: the
   * dialog then stays and shows that step instead of leaving.
   */
  next?: { label: string; text?: string; href?: string; onClick?: () => void } | null;
  /**
   * The minimal checkout step (owner, 1 Dec 2026: "clicking Pay must not open
   * the Add funds pop-up with presets again"). Only the screen changes; the
   * config, order, Razorpay and verify calls and every validation below are
   * the same ones the full dialog runs.
   *   "fixed": the amount was already chosen (the builder): it is shown, not
   *            asked for again. No preset cards.
   *   "any":   one amount field, no preset cards ("Or add any amount").
   *   null:    the full Add funds dialog, as before.
   * A fixed amount outside this account's limits falls back to the field.
   */
  checkout?: "fixed" | "any" | null;
  open: boolean;
  onClose: () => void;
  onCredited: (newBalanceRupees: number) => void;
  /** The payment went through but the server has not credited it yet
   *  ("pending" / "held_for_review"; the webhook settles it). The page uses
   *  this to re-read the wallet a few times instead of waiting for a reload. */
  onPending?: () => void;
  user: { full_name?: string; email?: string; id?: string; phone_number?: string | null } | null;
  /** The smallest top-up THIS customer may make right now — higher on a first
   *  top-up. From the wallet status; absent on an older control plane. */
  minTopupNow?: number | null;
  /** Set only when this customer can still claim the intro offer. */
  introOffer?: IntroOffer | null;
  /** Amount to preselect when the dialog opens (the intro offer button). */
  presetAmount?: number | null;
  /** ISO-3166 alpha-2 from sign-up, when the API reports it. */
  defaultCountry?: string | null;
  /** True when this customer has never topped up (the wallet still offers the
   *  intro). A successful payment then also fires the first_topup conversion. */
  isFirstTopup?: boolean;
  /** Bulk top-up bonus tiers from the wallet status (13 Oct 2026): a paid
   *  top-up of at least min_rupees earns percent extra, usable on GPU, CFD and
   *  Studio. Never on the same top-up as the intro offer. */
  bulkTiers?: BulkTier[] | null;
  /** `wallet_currency` from the wallet status the tiers above came from. When
   *  it differs from the account currency /payments/config reports (the
   *  customer has just chosen a country here), those tiers are stale. */
  walletCurrency?: string | null;
  /** The card chosen before sign-up (lib/gpu-start.ts, 10 Nov 2026): named
   *  here, and "Download Connect" for it once paid. */
  forGpu?: { name: string; href: string } | null;
}) {
  const { closing, requestClose: onClose } = useExit(closeNow);
  const [config, setConfig] = useState<PaymentsConfig | null>(null);
  // The account's currency once /payments/config has answered. An older
  // control plane does not report one and is INR-only.
  const currency: Currency = parseCurrency(config?.currency) ?? "INR";
  const isUsd = currency === "USD";
  const money = (v: number) => formatMoney(v, currency);
  const countryRequired = Boolean(config?.country_required);
  // "Your account is billed in US dollars." -- shown once, right after the
  // customer's country choice fixed it.
  const [justFixedUsd, setJustFixedUsd] = useState(false);
  const [savingCountry, setSavingCountry] = useState(false);
  // India chosen (which fixes rupees for good) from a connection Cloudflare
  // places elsewhere: ask once, "Are you in India?" (owner, 16 Oct 2026).
  // Never a block; the API alerts the owner either way.
  const [ipCountry, setIpCountry] = useState<string | null>(null);
  const [askIndia, setAskIndia] = useState(false);
  useEffect(() => {
    if (open && countryRequired) fetchIpCountry(API).then(setIpCountry);
  }, [open, countryRequired]);
  // The intro offer is shown only in the account's own currency.
  const intro = introOffer && introOffer.currency === currency ? introOffer : null;
  const [states, setStates] = useState<GstState[]>([]);
  const [amount, setAmount] = useState<string>("");
  // Funnel: the dialog opened (the step after mobile verification).
  useEffect(() => {
    if (open) trackWebEvent("topup_dialog_open", { first: Boolean(isFirstTopup), currency: walletCurrency ?? undefined });
  }, [open, isFirstTopup, walletCurrency]);
  const pickAmount = (v: number | string, preset: boolean) => {
    setAmount(String(v));
    setError("");
    const n = Number(v);
    if (Number.isFinite(n) && n > 0) trackWebEvent("topup_amount_selected", { amount: n, currency: walletCurrency ?? undefined, preset });
  };
  const [name, setName] = useState(user?.full_name ?? "");
  // GST invoice (23 Nov 2026): ticked and both checks passed, or not.
  const [gst, setGst] = useState({ wanted: false, ready: false });
  const onGstChange = useCallback((v: { wanted: boolean; ready: boolean }) => {
    setGst((g) => (g.wanted === v.wanted && g.ready === v.ready ? g : v));
    setError("");
  }, []);
  // Bundled list until the API answers; then the API's list (every country a
  // sign-up could have chosen) with the bundled ones kept, so it never shrinks.
  const [countries, setCountries] = useState<Country[]>(COUNTRIES);
  const [countryIso, setCountryIso] = useState(countryByIso(defaultCountry)?.iso ?? INDIA.iso);
  const isIndia = countryIso === "IN";
  const [stateCodeTyped, setStateCode] = useState("");
  // The account's saved state, if any, stands until the customer picks one.
  const savedState = config?.default_billing_state_code && config.default_billing_state_code !== FOREIGN_STATE_CODE
    ? config.default_billing_state_code : "";
  const stateCode = stateCodeTyped || savedState;
  // India consumers are never asked for a state (owner, 30 Dec 2026): Karnataka,
  // GST code 29, unless the account already has one saved. Only a GST invoice
  // (the business path) asks for the state, because it sets the place of supply.
  const needState = isIndia && !isUsd && gst.wanted;
  const billingState = isIndia ? (stateCode || (needState ? "" : DEFAULT_IN_STATE)) : FOREIGN_STATE_CODE;
  // "What stopped you?" (owner, 30 Dec 2026): shown once per opening, only when
  // the payment window is closed without paying.
  const [stopped, setStopped] = useState<{ topupId: number | null } | null>(null);
  const askedStopped = useRef(false);
  // Reset on each new opening (set during render, React's pattern for this).
  const [seenOpen, setSeenOpen] = useState(open);
  if (open !== seenOpen) {
    setSeenOpen(open);
    if (open) setStopped(null);
  }
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<null | { credited: number; balance: number; bonus: number }>(null);
  // This payment was the account's first (27 Nov 2026). Kept apart from the
  // prop, which turns false as soon as the wallet is re-read after paying.
  const [paidFirst, setPaidFirst] = useState(false);
  const bonusNowRef = useRef(0);
  // A new opening is a new payment: never show the last one's receipt.
  useEffect(() => {
    if (open) setDone(null);
    if (open) setNameDone(false);
    if (open) askedStopped.current = false;
  }, [open]);
  // Paid: party paper once; a FIRST payment then moves on to the download
  // (unless `next` keeps the customer here). "Stay here" cancels the move.
  const [leaving, setLeaving] = useState(false);
  const stopLeaving = useRef<() => void>(() => {});
  // The optional name step after a first payment (owner, 30 Dec 2026). The
  // move to the download page waits until it is saved or skipped.
  const [nameDone, setNameDone] = useState(false);
  const [askName, setAskName] = useState(false);
  const [greetName, setGreetName] = useState("");
  const downloadHref = forGpu?.href ?? (paidFirst ? "/download?step=4" : "/download");
  // Connect cannot be installed on a phone or tablet (owner, 30 Dec 2026).
  const [onPhone, setOnPhone] = useState(false);
  useEffect(() => setOnPhone(isPhoneOrTablet()), []);
  useEffect(() => {
    if (done) confettiBurst();
  }, [done]);
  useEffect(() => {
    if (!done) return;
    // Only a first-time payer is taken to the download page (owner, 1 Dec
    // 2026); returning customers already have Connect and stay put.
    if (nextStep || !paidFirst || !nameDone || onPhone) return;
    setLeaving(true);
    // Long enough to enjoy the celebration first (owner, 30 Dec 2026).
    const t = setTimeout(() => window.location.assign(downloadHref), 4500);
    const stop = () => clearTimeout(t);
    stopLeaving.current = () => {
      stop();
      setLeaving(false);
    };
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per payment, after the name step
  }, [done, nameDone]);
  // Coupon code (5 Dec 2026).
  const [codeOpen, setCodeOpen] = useState(false);
  const [codeText, setCodeText] = useState("");
  const [codeBusy, setCodeBusy] = useState(false);
  const [codeError, setCodeError] = useState("");
  const codeTried = useRef(false);

  // "Start small" (owner, 6 Dec 2026): a new account that may buy the Small
  // project pack chooses between it and a top-up at the top of the window.
  // The offer and the eligibility are the API's (/customer/gpu-extras, the
  // read My Activity's pack card uses). Choosing the pack switches this window
  // into the existing pack checkout (purpose "project_pack"); nothing about
  // the payment is new. Not shown when the amount was already chosen
  // (checkout "fixed"), nor when the window was opened for the pack itself.
  const [packOffer, setPackOffer] = useState<ProjectPackOffer | null>(null);
  // The starter offer (21 Dec 2026), from the same read: while a new account may
  // buy it, it is the "Start small" choice in place of the pack (the smaller
  // first step); the pack stays on My Activity and /pricing.
  const [starterOffer, setStarterOffer] = useState<StarterOffer | null>(null);
  const [choice, setChoice] = useState<"pack" | "funds">("funds");
  const fundsAmount = useRef("");
  useEffect(() => {
    if (!open || packProp || checkout === "fixed" || !isFirstTopup) return;
    let live = true;
    apiFetch(`${API}/customer/gpu-extras`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((x: { project_pack?: ProjectPackOffer | null; starter_offer?: StarterOffer | null } | null) => {
        if (!live) return;
        setPackOffer(x?.project_pack ?? null);
        setStarterOffer(x?.starter_offer ?? null);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [open, packProp, checkout, isFirstTopup]);
  const starter =
    !packProp && checkout !== "fixed" && isFirstTopup && !countryRequired && starterBuyable(starterOffer, currency)
      ? starterOffer
      : null;
  const offer =
    !starter && !packProp && checkout !== "fixed" && isFirstTopup && !countryRequired && packOffer && packOffer.eligible === true &&
    !packOffer.mine && typeof packOffer.price === "number" && packOffer.price > 0 && parseCurrency(packOffer.currency) === currency
      ? packOffer
      : null;
  const choosingPack = choice === "pack" && (offer != null || starter != null);
  // The card for the pack's hours (owner, 8 Dec 2026): the cheapest first, as the API lists them.
  const [packSlug, setPackSlug] = useState<string | null>(null);
  const pack = useMemo(() => {
    if (packProp) return packProp;
    if (choosingPack && starter) {
      return { price: starter.price, label: WARM_UP_NAME, summary: starterSummary(starter), purpose: "starter_offer" as const };
    }
    if (!choosingPack || !offer) return null;
    const o = packOnCard(offer, packSlug);
    return { price: o.price, label: PACK_NAME, summary: packSummary(o), profile_slug: o.profile_slug };
  }, [packProp, choosingPack, offer, packSlug, starter]);
  // After paying for the pack chosen here: the same next step My Activity gives.
  const nextStep = next ?? (pack && !packProp ? { label: "Download Connect", text: `${pack.label} is being set up. It is ready in a minute or two.`, href: "/download" } : null);

  const loadConfig = useCallback(async (): Promise<PaymentsConfig | null> => {
    const token = sessionMarker();
    if (!token) return null;
    try {
      let r = await apiFetch(`${API}/payments/config`);
      // nginx allows /api/payments/ about one request a second (burst 3);
      // the page's own history calls can use that up as the dialog opens.
      // A 429 is "wait", not "recharge is off": try again once.
      if (r.status === 429) {
        await new Promise((res) => setTimeout(res, 1500));
        r = await apiFetch(`${API}/payments/config`);
      }
      const c: PaymentsConfig | null = r.ok ? await r.json() : null;
      if (!c) return null;
      // The effective floor is the higher of the gateway's minimum and this
      // customer's own (a first top-up starts at the intro price). The new
      // fields win; the wallet-status prop is for an older control plane.
      const min = c.min_topup ?? c.min_topup_rupees;
      const max = c.max_topup ?? c.max_topup_rupees;
      const now = c.min_topup_now ?? c.min_topup_rupees_now ?? minTopupNow ?? 0;
      const floor = Math.max(min, now);
      const fixed = { ...c, min_topup_rupees: floor, max_topup_rupees: max };
      setConfig(fixed);
      setAmount(String(packProp ? packProp.price : presetAmount && presetAmount >= floor && presetAmount <= max ? presetAmount : floor));
      return fixed;
    } catch {
      setConfig({ enabled: false, key_id: null, min_topup_rupees: 500, max_topup_rupees: 50000 });
      return null;
    }
  }, [minTopupNow, presetAmount, packProp]);

  useEffect(() => {
    if (!open) return;
    const token = sessionMarker();
    if (!token) return;

    loadConfig().then((c) => {
      // A code from a link (?code=) is applied once, on a rupee account that has none yet.
      const remembered = rememberedCoupon();
      if (!c || codeTried.current || !remembered || c.coupon || (c.currency ?? "INR") !== "INR") return;
      codeTried.current = true;
      setCodeText(remembered);
      setCodeOpen(true);
      applyCode(remembered);
    });

    fetchIndianGstStates(API).then(setStates);
    fetchCountries(API).then((list) => setCountries(withBundledCountries(list)));

    loadRazorpay();
  }, [open, loadConfig]);

  async function applyCode(raw?: string) {
    const code = (raw ?? codeText).trim();
    if (!code) { setCodeError("Enter a code."); return; }
    setCodeBusy(true);
    setCodeError("");
    try {
      const r = await apiFetch(`${API}/payments/coupon`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (!r.ok) {
        const body = await r.json().catch(() => null);
        setCodeError(body?.detail?.message || "That code could not be applied. Try again.");
        return;
      }
      forgetCoupon();
      await loadConfig();
    } catch {
      setCodeError("That code could not be applied. Try again.");
    } finally {
      setCodeBusy(false);
    }
  }

  // The sign-up country arrives with the wallet status, possibly after the
  // dialog mounted; adopt it until the customer picks one themselves.
  const [countryTouched, setCountryTouched] = useState(false);
  useEffect(() => {
    const code = defaultCountry?.toUpperCase();
    const iso = countries.find((c) => c.iso === code)?.iso;
    if (iso && !countryTouched) setCountryIso(iso);
  }, [defaultCountry, countryTouched, countries]);
  // No country on the account yet (the server's 409 country_required): the
  // connection's country is preselected, so the choice is one tap.
  const [ipApplied, setIpApplied] = useState<string | null>(null);
  if (countryRequired && ipCountry && ipApplied !== ipCountry && !countryTouched && !defaultCountry) {
    setIpApplied(ipCountry);
    const iso = countries.find((c) => c.iso === ipCountry.toUpperCase())?.iso;
    if (iso) setCountryIso(iso);
  }

  // A USD account bills to its own (foreign) country: India is not offered,
  // and the Indian default is dropped until the customer picks.
  const countryOptions = isUsd ? countries.filter((c) => c.iso !== INDIA.iso) : countries;
  useEffect(() => {
    if (isUsd && countryIso === INDIA.iso) {
      const own = defaultCountry?.toUpperCase();
      setCountryIso(own && own !== INDIA.iso ? own : "");
    }
  }, [isUsd, countryIso, defaultCountry]);

  // Bonus tiers in the account's currency. The wallet's are used while they
  // are in the same currency; otherwise (a USD account whose wallet status
  // predates its country choice) the USD ladder from the rate card.
  const rateCard = useRateCard(open && isUsd);
  const tiersMatch = (parseCurrency(walletCurrency) ?? "INR") === currency;
  const tiers: BulkTier[] | null =
    config?.bulk_topup_tiers
      ? config.bulk_topup_tiers
      : bulkTiers && bulkTiers.length && tiersMatch
      ? bulkTiers
      : isUsd
        ? usdRates(rateCard).bulk_topup_tiers.map((t) => ({
            min: t.min,
            bonus: t.bonus,
            percent: t.percent,
            min_rupees: t.min,
            bonus_rupees: t.bonus,
          }))
        : tiersMatch ? bulkTiers ?? null : null;

  // "Hello 2027" (21 Dec 2026): never on a first top-up (the intro offer) or a pack.
  const newYear = !intro && !pack ? newYearFor(config?.new_year_offer, currency) : null;

  const presets = presetAmounts(
    config?.min_topup_rupees ?? minTopupNow ?? 500,
    config?.max_topup_rupees ?? 50000,
    isUsd ? PRESET_LADDER_USD : PRESET_LADDER,
    newYearPresetMins((tiers ?? []).map(tierMin), newYear),
  );

  // First top-up of an account with no country yet: the country (and, in
  // India, the state) is saved first, which fixes the account's currency.
  const saveCountry = useCallback(async (confirmedIndia = false) => {
    setError("");
    const token = sessionMarker();
    if (!token) return setError("Please sign in again.");
    if (!countryIso) return setError("Select your country.");
    if (countryIso === INDIA.iso && ipCountry && ipCountry !== INDIA.iso && !confirmedIndia) {
      return setAskIndia(true);
    }
    setAskIndia(false);
    setSavingCountry(true);
    try {
      const r = await apiFetch(`${API}/verification/location`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          country_code: countryIso,
          state_code: countryIso === INDIA.iso ? stateCode || DEFAULT_IN_STATE : FOREIGN_STATE_CODE,
        }),
      });
      if (!r.ok) {
        const body = await r.json().catch(() => null);
        const d = body?.detail;
        throw new Error(typeof d === "string" ? d : d?.message ?? "We could not save your country. Try again.");
      }
      const c = await loadConfig();
      if (!c) throw new Error("We could not load your billing details. Reload the page and try again.");
      if (c.country_required) throw new Error("We could not save your country. Try again.");
      if (parseCurrency(c.currency) === "USD") setJustFixedUsd(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSavingCountry(false);
    }
  }, [countryIso, stateCode, loadConfig, ipCountry]);

  // THE LIMIT HAS TO ARRIVE WHILE THEY TYPE, NOT AFTER THEY COMMIT.
  //
  // It was already on screen -- "Rs 500 - Rs 50,000", 12px at 40% opacity,
  // folded into a sentence about GST -- and it was still possible to enter 100,
  // press Pay and feel refused by a form that had not said anything. Text that
  // is present and unread is not a message; it is an alibi.
  const typedRupees = Number(amount);
  const amountTooLow = !pack && Boolean(config) && amount.trim() !== "" &&
    Number.isFinite(typedRupees) && typedRupees < (config?.min_topup_rupees ?? 500);
  const amountTooHigh = !pack && Boolean(config) && amount.trim() !== "" &&
    Number.isFinite(typedRupees) && typedRupees > (config?.max_topup_rupees ?? 50000);

  const pay = useCallback(async () => {
    setError("");
    const token = sessionMarker();
    if (!token) return setError("Please sign in again.");
    if (!config?.enabled || !config.key_id) return setError("Online recharge is not available right now.");

    if (config.country_required) return setError("Choose your country first.");

    const rupees = pack ? pack.price : Number(amount);
    if (!pack && (!Number.isFinite(rupees) || rupees < config.min_topup_rupees || rupees > config.max_topup_rupees)) {
      return setError(
        `Enter an amount between ${formatMoney(config.min_topup_rupees, currency)} and ${formatMoney(config.max_topup_rupees, currency)}.`,
      );
    }
    if (!countryIso) return setError("Select your country.");
    if (isUsd && isIndia) return setError("Your account is billed in US dollars. Select your country outside India.");
    if (gst.wanted && !gst.ready && isIndia && !isUsd) {
      return setError("Finish the GSTIN and bank account checks for a GST invoice, or untick it.");
    }
    if (isIndia) {
      if (needState && !stateCode) return setError("Select your state. It sets the place of supply on your GST invoice.");
      // Optional (owner, 16 Oct 2026): checked only when one is typed.
      if (pincode.trim() && !/^\d{6}$/.test(pincode.trim())) {
        return setError("A PIN code has 6 digits. Correct it, or leave it empty.");
      }
    }

    setBusy(true);
    let topupId: number | null = null;
    try {
      const ok = await loadRazorpay();
      if (!ok) {
        trackWebEvent("payment_result", { result: "window_failed", stage: "script", amount: rupees, currency });
        flushWebEvents();
        throw new Error(WINDOW_FAILED);
      }

      const orderRes = await apiFetch(`${API}/payments/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // `amount` and `currency` from 15 Oct 2026; `amount_rupees` (the same
          // number, in the account's currency) for an older server.
          amount: rupees,
          currency,
          amount_rupees: rupees,
          ...(pack
            ? pack.purpose === "gpu_pass"
              ? { purpose: "gpu_pass", profile_slug: pack.profile_slug, pack: pack.pack_key }
              : (pack.purpose ?? "project_pack") === "starter_offer"
                ? { purpose: "starter_offer" }
                : { purpose: "project_pack", ...(pack.profile_slug ? { profile_slug: pack.profile_slug } : {}) }
            : {}),
          ...(gst.wanted && gst.ready && isIndia && !isUsd ? { gst_invoice: true } : {}),
          billing_address: {
            name: name.trim() || undefined,
            city: city.trim() || undefined,
            // Outside India is GST state 96 (foreign country): export, no GST.
            // India without a GST invoice: Karnataka (29) unless one is saved.
            state_code: billingState,
            country_code: countryIso,
            pincode: pincode.trim() || undefined,
          },
        }),
      });
      const order = await orderRes.json();
      if (orderRes.status === 409 && order?.detail?.code === "currency_mismatch") {
        throw new Error(
          "Your account's billing currency has changed since this page loaded. Reload the page and try again.",
        );
      }
      if (orderRes.status === 409 && order?.detail?.code === "country_required") {
        // The server could not set the country from the mobile: show the
        // one-tap country choice (preselected from the connection).
        await loadConfig();
        throw new Error("Choose your billing country to continue.");
      }
      if (!orderRes.ok) {
        const d = order?.detail;
        throw new Error(
          typeof d === "string" ? d
            : d?.message ?? (Array.isArray(d) ? d[0]?.msg : null) ?? "Could not start the payment.",
        );
      }

      // Meta InitiateCheckout, paired with the server's copy by
      // checkout_<topup id> (24 Nov 2026). No id in the response: the
      // server's copy stands alone.
      const orderCurrency: string = order.currency ?? currency;
      topupId = typeof order.topup_id === "number" ? order.topup_id : null;
      trackCheckoutStarted(order.topup_id, rupees, orderCurrency);

      // Funnel: the checkout is about to open (the API writes the same step
      // when the order is created; a visitor counts once). Flushed now: the
      // Razorpay window takes the page's attention.
      trackWebEvent("topup_amount_selected", { amount: rupees, currency, preset: presets.includes(rupees) });
      trackWebEvent("payment_started", { provider: "razorpay", amount: rupees, currency, first: Boolean(isFirstTopup) });
      flushWebEvents();
      await new Promise<void>((resolve, reject) => {
        const rzp = new window.Razorpay!({
          key: order.key_id,
          order_id: order.order_id,
          // Minor units of the order's currency: paise or cents.
          amount: order.amount_minor ?? order.amount_paise,
          currency: order.currency ?? currency,
          name: "Coreframe Cloud",
          description: pack ? `${pack.label} ${formatMoney(rupees, currency)}` : `Wallet top-up ${formatMoney(rupees, currency)}`,
          // The verified mobile from /verify (E.164), so Razorpay does not ask again.
          prefill: {
            name: name || user?.full_name || "",
            email: user?.email || "",
            ...(user?.phone_number && /^\+\d{8,15}$/.test(user.phone_number) ? { contact: user.phone_number } : {}),
          },
          theme: { color: "#22d3ee" },
          // UPI FIRST FOR RUPEE PAYMENTS (funnel audit, 22 Oct 2026). Of the
          // last four Indian first top-ups that reached this window, two were
          // closed unpaid; the two that paid, paid by UPI. Razorpay's checkout
          // otherwise opens on whatever method it last saw, so a phone shows
          // cards first. The block pins UPI to the top and leaves every other
          // method below it (show_default_blocks). Dollar orders are card-only
          // and get Razorpay's default layout.
          ...(isUsd
            ? {}
            : {
                config: {
                  display: {
                    blocks: {
                      upi: { name: "Pay by UPI", instruments: [{ method: "upi" }] },
                    },
                    sequence: ["block.upi"],
                    preferences: { show_default_blocks: true },
                  },
                },
              }),
          // Razorpay hands us three fields; the SERVER decides whether they
          // constitute a paid order. Nothing is credited on this side.
          handler: async (resp: Record<string, string>) => {
            // They paid: AddPaymentInfo (once per order) before the verify.
            trackPaymentAttempt(order.topup_id, rupees, orderCurrency);
            try {
              const vr = await apiFetch(`${API}/payments/verify`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  razorpay_order_id: resp.razorpay_order_id,
                  razorpay_payment_id: resp.razorpay_payment_id,
                  razorpay_signature: resp.razorpay_signature,
                }),
              });
              const v = await vr.json();
              if (!vr.ok) throw new Error(v?.detail ?? "We could not confirm that payment.");
              // Since the money guard (15 Oct 2026) the server credits only a
              // payment whose currency and amount it has confirmed with
              // Razorpay. "pending" (not confirmed yet; the webhook credits it)
              // and "held_for_review" come back 200 with a message to show.
              if (v?.status && v.status !== "success") {
                trackWebEvent("payment_result", { result: String(v.status), amount: rupees, currency });
                onPending?.();
                throw new Error(v?.message ?? "Payment received; your wallet updates within a few minutes.");
              }
              trackWebEvent("payment_result", { result: "paid", amount: rupees, currency });
              // Server-confirmed payment, so this is a real purchase. Value is
              // what the customer paid (GST included), not the net credit; the
              // payment id deduplicates across GA4, Google Ads and Meta.
              trackConversion("purchase", {
                value: rupees,
                currency: order.currency ?? currency,
                transaction_id: resp.razorpay_payment_id,
                location: "wallet_topup",
              });
              if (isFirstTopup) {
                trackConversion("first_topup", {
                  value: rupees,
                  currency: order.currency ?? currency,
                  transaction_id: resp.razorpay_payment_id,
                  location: "wallet_topup",
                });
              }
              setPaidFirst(Boolean(isFirstTopup) && !pack);
              // Ask only when we don't have a name yet; greet them by it either way.
              const known = (user?.full_name || "").trim();
              setAskName(Boolean(isFirstTopup) && !known);
              setNameDone(!(isFirstTopup && !known));
              setGreetName(isFirstTopup && known ? known.split(" ")[0] : "");
              setDone({
                credited: v.net_wallet_credit_rupees ?? rupees,
                balance: v.wallet_balance_rupees ?? 0,
                // The bonus the server adds for this amount (same rule the cards show).
                bonus: Math.max(0, bonusNowRef.current || 0),
              });
              onCredited(v.wallet_balance_rupees ?? 0);
              resolve();
            } catch (e) {
              // The money may well have left their account — the webhook
              // credits it independently, so say that rather than implying
              // the payment failed.
              reject(e instanceof Error ? e : new Error("Verification failed."));
            }
          },
          modal: {
            ondismiss: () => {
              // Closed without paying: the leak the funnel audit found (6 of
              // 13 orders in 30 days). Flushed: the dialog may be closed next.
              trackWebEvent("payment_result", { result: "closed", amount: rupees, currency });
              flushWebEvents();
              reject(new Error("__dismissed__"));
            },
          },
        });
        // A failed attempt is still payment details entered: AddPaymentInfo,
        // once per order (the success handler shares the guard).
        try {
          rzp.on?.("payment.failed", () => trackPaymentAttempt(order.topup_id, rupees, orderCurrency));
        } catch {
          /* older checkout.js: no event hook */
        }
        rzp.open();
        // Watchdog (29 Dec 2026): if Razorpay's frame has not appeared after 20 s, stop waiting and tell
        // the customer instead of spinning forever. The order stays unpaid; nothing was charged.
        const started = Date.now();
        const watch = window.setInterval(() => {
          const frame = document.querySelector<HTMLIFrameElement>("iframe.razorpay-checkout-frame");
          const shown = !!frame && frame.getBoundingClientRect().height > 0;
          if (shown) { window.clearInterval(watch); return; }
          if (Date.now() - started > 20000) {
            window.clearInterval(watch);
            trackWebEvent("payment_result", { result: "window_failed", stage: "frame", amount: rupees, currency });
            flushWebEvents();
            // Reject first: closing may fire ondismiss, which would otherwise hide this message.
            reject(new Error(WINDOW_FAILED));
            try { (rzp as { close?: () => void }).close?.(); } catch { /* nothing to close */ }
          }
        }, 1000);
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Something went wrong.";
      if (msg === "__dismissed__") {
        setError("");
        if (!askedStopped.current) {
          askedStopped.current = true;
          setStopped({ topupId });
        }
      } else if (msg.includes("confirm that payment")) {
        trackWebEvent("payment_result", { result: "unconfirmed", amount: rupees, currency });
        onPending?.();
        setError(
          "Your payment went through, but we couldn't confirm it here. It'll be credited automatically within a few minutes. Refresh this page, and contact us if it hasn't appeared.",
        );
      } else {
        setError(msg);
      }
    } finally {
      setBusy(false);
    }
  }, [amount, city, config, countryIso, currency, isFirstTopup, isIndia, isUsd, name, onCredited, onPending, pincode, presets, stateCode, needState, billingState, loadConfig, user, gst.wanted, gst.ready, pack]);

  // "Other": a free amount typed in place of a card. The limits show while the
  // field has focus, and an out-of-range amount says so in the same slot.
  const [otherMode, setOtherMode] = useState(false);
  const [amountFocused, setAmountFocused] = useState(false);
  const isOther = (otherMode || (amount !== "" && !presets.includes(Number(amount))));
  // Country search: a text field over the country list. While typing, the
  // typed text shows; an exact name selects that country; leaving the field
  // puts back the selected country's name.
  const [countryText, setCountryText] = useState<string | null>(null);
  // The minimal step shows the amount as fixed only while it IS the amount
  // that was asked for (loadConfig replaces an out-of-range one with the floor).
  const compact = checkout != null || choosingPack;
  const fixedAmount = choosingPack || (compact && checkout === "fixed" && presetAmount != null && Number(amount) === presetAmount);

  // The builder's bar (6 Dec 2026): while the receipt's Pay is off screen,
  // the total and Pay ride along at the bottom of the dialog.
  const payRef = useRef<HTMLButtonElement>(null);
  const [payInView, setPayInView] = useState(true);
  useEffect(() => {
    const el = payRef.current;
    if (!open || !el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setPayInView(e.isIntersecting), { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [open, config, done, countryRequired, choosingPack]);

  // Billing folds to one line (owner, 30 Dec 2026): the country is shown, and
  // the GST invoice and the name and address open from quiet links.
  const [countryOpen, setCountryOpen] = useState(false);
  const [addrOpen, setAddrOpen] = useState(false);
  const [gstSignal, setGstSignal] = useState(0);
  const [gstAvailable, setGstAvailable] = useState(false);

  // Ad traffic (owner, 30 Dec 2026): someone who came from an ad came for the
  // Rs 99 Warm-up, so it is the preselected choice whenever this account can
  // buy it. Once per opening; their own tap always wins after that.
  const adPreselected = useRef(false);
  useEffect(() => {
    if (!open) {
      adPreselected.current = false;
      return;
    }
    if (adPreselected.current || !starter || !config || choice !== "funds") return;
    adPreselected.current = true;
    if (!cameFromAd()) return;
    fundsAmount.current = amount;
    // A one-time sync from outside React (the stored ad click), guarded by the ref above.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAmount(String(starter.price));
    setChoice("pack");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per opening, when the offer arrives
  }, [open, starter, config]);

  if (!open) return null;

  const fieldCls = "cf-flow-input";
  const labelCls = "cf-flow-label";
  const helperCls = "cf-flow-hint";

  const countryField = (options: Country[]) => (
    <div className="min-w-0">
      <label htmlFor="cf-topup-country" className={labelCls}>Billing country</label>
      <input
        id="cf-topup-country"
        list="cf-topup-countries"
        autoComplete="country-name"
        placeholder="Search your country"
        value={countryText ?? options.find((c) => c.iso === countryIso)?.country ?? ""}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const v = e.target.value;
          setCountryText(v);
          const hit = options.find((c) => c.country.toLowerCase() === v.trim().toLowerCase());
          if (hit) {
            setCountryIso(hit.iso);
            setCountryTouched(true);
            setError("");
          }
        }}
        onBlur={() => setCountryText(null)}
        className={fieldCls}
      />
      <datalist id="cf-topup-countries">
        {options.map((c) => (
          <option key={c.iso} value={c.country} />
        ))}
      </datalist>
    </div>
  );

  const stateField = (
    <div className="min-w-0">
      <label htmlFor="cf-topup-state" className={labelCls}>State</label>
      <select
        id="cf-topup-state"
        value={stateCode}
        onChange={(e) => { setStateCode(e.target.value); setError(""); }}
        className={fieldCls}
      >
        {/* Options carry their own colours: Chrome paints the native
            dropdown itself, so each option states the page's paper and ink. */}
        <option value="" className="bg-paper text-ink">Select</option>
        {states.map((s) => (
          <option key={s.code} value={s.code} className="bg-paper text-ink">
            {s.name}
          </option>
        ))}
      </select>
    </div>
  );

  const errorLine = error ? (
    <p role="alert" className="cf-flow-error break-words">
      {error}
    </p>
  ) : null;

  // What each card adds. On a first top-up the intro offer takes the place of
  // the bulk bonus at every amount (they never stack; topup_bonus on the API).
  // 23 Nov 2026: the intro bonus is a percent of the amount, capped (50%, up
  // to Rs 2,500 / $50), so each card shows its own. Fixed bonus on an older server.
  const introPct = config?.intro_offer_bonus_percent_now ?? null;
  const introCap = config?.intro_offer_bonus_cap_now ?? null;
  const introBonusFor = (p: number): number => {
    if (!intro || p < intro.price) return 0;
    if (introPct && introPct > 0) {
      let b = (p * introPct) / 100;
      if (introCap && introCap > 0) b = Math.min(b, introCap);
      return isUsd ? Math.round(b * 100) / 100 : Math.floor(b);
    }
    return intro.bonus ?? 0;
  };
  // The bonus a later top-up earns: the largest of the bulk tier, an open second-top-up offer and
  // the New Year bonus (what the server credits, services/topup_bonus.py), never more than one.
  const second = config?.second_topup_offer && config.second_topup_offer.currency === currency
    ? config.second_topup_offer : null;
  const laterBonusFor = (p: number): number => {
    const bulk = bulkBonusFor(p, tiers);
    const sec = second ? Math.min(Math.round(p * second.percent) / 100, second.cap) : 0;
    return Math.max(bulk, sec, newYearBonusFor(p, newYear));
  };
  // "Recommended" (owner, 6 Dec 2026): the smallest amount card that reaches
  // the largest bonus this account can get right now. No bonus on any card, no tag.
  const recommendedAmount = (() => {
    const bonusOf = (p: number) => (intro ? introBonusFor(p) : laterBonusFor(p));
    const best = Math.max(0, ...presets.map(bonusOf));
    if (best <= 0) return null;
    return presets.find((p) => bonusOf(p) >= best - 0.005) ?? null;
  })();
  const cardNote = (p: number): string => {
    const b = intro ? introBonusFor(p) : laterBonusFor(p);
    if (b <= 0) return "";
    // A bigger card that adds no more bonus than a smaller one says so, or it
    // reads like a mistake (Fable review, 30 Dec).
    const capped = presets.some((q) => q < p && (intro ? introBonusFor(q) : laterBonusFor(q)) >= b - 0.005);
    return `+${bonusMoney(b, currency)} ${capped ? "max" : "bonus"}`;
  };

  const paying = Number(amount);
  const payingOk = Number.isFinite(paying) && paying > 0 && !amountTooLow && !amountTooHigh;
  const detail: string =
    payingOk && intro && !pack && introBonusFor(paying) > 0
      ? [
          introPct && introCap ? `Bonus up to ${bonusMoney(introCap, currency)}` : "",
          intro.validityDays ? `use within ${intro.validityDays} days` : "",
          forGpu && intro.gpuName && !intro.gpuName.includes(forGpu.name) && !forGpu.name.includes(intro.gpuName)
            ? `works on your ${forGpu.name} too`
            : "",
        ].filter(Boolean).join(", ")
      : "";

  // The free-amount field: under the "Other" tile, and the only amount control
  // in the minimal step.
  const amountInput = (focus: boolean) => (
    <>
      <label htmlFor="cf-topup-amount" className="sr-only">
        Amount in {isUsd ? "US dollars" : "rupees"}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[16px] text-ink-3">
          {isUsd ? "$" : "₹"}
        </span>
        <input
          id="cf-topup-amount"
          type="number"
          autoFocus={focus}
          inputMode={isUsd ? "decimal" : "numeric"}
          step={isUsd ? "0.01" : undefined}
          value={amount}
          onChange={(e) => { setAmount(e.target.value); setError(""); }}
          onFocus={() => setAmountFocused(true)}
          onBlur={() => setAmountFocused(false)}
          min={config?.min_topup_rupees ?? 500}
          max={config?.max_topup_rupees ?? 50000}
          aria-invalid={amountTooLow || amountTooHigh}
          className={`${fieldCls} pl-8 tabular-nums`}
        />
      </div>
      {config && (amountTooLow || amountTooHigh) ? (
        <p className="cf-flow-error">
          {amountTooLow
            ? `The smallest top-up is ${money(config.min_topup_rupees)}.`
            : `The largest top-up is ${money(config.max_topup_rupees)}.`}
        </p>
      ) : config && amountFocused ? (
        <p className={helperCls}>
          {money(config.min_topup_rupees)} to {money(config.max_topup_rupees)}
        </p>
      ) : null}
    </>
  );

  // What is paid and what the wallet gets: one line, the receipt above Pay.
  const bonusNow = payingOk && !pack ? (intro ? introBonusFor(paying) : laterBonusFor(paying)) : 0;
  bonusNowRef.current = bonusNow;
  const payGet = pack && payingOk ? (
    <div aria-live="polite" className="flex items-baseline justify-between gap-4">
      <p className="min-w-0 text-[15px] leading-5 font-medium text-ink">{pack.label}</p>
      <p className="cf-flow-amount text-[28px] leading-8 text-ink">{money(paying)}</p>
    </div>
  ) : payingOk ? (
    <div aria-live="polite">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-[14px] leading-5 text-ink-2">Your wallet gets</p>
        <p key={paying + bonusNow} className="cf-total-bump cf-flow-amount text-[28px] leading-8 text-ink">
          {bonusMoney(paying + bonusNow, currency)}
        </p>
      </div>
      {bonusNow > 0 ? (
        <p className="mt-1 text-right text-[13px] leading-[18px] text-ink-2">
          {money(paying)} + <span className="font-medium text-[oklch(42%_0.11_150)]">{bonusMoney(bonusNow, currency)} bonus</span>
        </p>
      ) : null}
    </div>
  ) : null;

  const trustLine = isUsd
    ? "Secure payment by Razorpay. Cards from any country."
    : isIndia
      ? "Secure payment by Razorpay. UPI, cards, netbanking."
      : // Owner decision 16 Oct 2026: on a rupee account, a billing country
        // outside India is an export (no GST) only when the card was issued
        // outside India; otherwise GST is included in the same rupee amount.
        "Secure payment by Razorpay. GST included unless your card was issued outside India.";

  const showAmount = !choosingPack;
  const showCode = !pack && !isUsd && Boolean(config);
  const compactAmountHead = compact && fixedAmount;
  // Pack or top-up: the amount moves with the choice and comes back unchanged.
  const choose = (c: "pack" | "funds") => {
    const startOffer = starter ?? offer;
    if (c === choice || !startOffer) return;
    if (c === "pack") {
      fundsAmount.current = amount;
      setAmount(String(startOffer.price));
    } else {
      setAmount(fundsAmount.current || String(config?.min_topup_rupees ?? ""));
    }
    setChoice(c);
    setError("");
  };
  const payDisabled = busy || !config || amountTooLow || amountTooHigh || (gst.wanted && !gst.ready && isIndia && !isUsd);
  const barOn = !payInView && Boolean(config?.enabled) && !countryRequired && !done && !stopped;
  const countryName = countries.find((c) => c.iso === countryIso)?.country ?? "";
  const showCountry = countryOpen || !countryIso;
  const showGst = config?.enabled && isIndia && !isUsd;

  const closeBtn = (
    <button
      type="button"
      onClick={onClose}
      aria-label="Close"
      className="-mt-2 -mr-3 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-3 transition hover:bg-paper-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-ink"
    >
      <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M2 2l10 10M12 2 2 12" />
      </svg>
    </button>
  );

  return (
    <div
      className="fixed inset-0 z-[100] flex items-stretch justify-center overflow-y-auto overscroll-contain bg-ink/40 backdrop-blur-[2px] sm:items-center sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cf-topup-title"
      data-closing={closing || undefined}
    >
      <div className="cf-flow cf-flow-sheet" onClick={(e) => e.stopPropagation()}>
        {done ? (
          <div role="status">
            <div className="flex items-start gap-4">
              <div className="min-w-0 flex-1">
                {/* The end of sign-up (27 Nov 2026): three steps done, one left,
                    and that one is the button below. */}
                {paidFirst ? <FlowProgress current={4} gpuFlowOnly /> : null}
              </div>
              {closeBtn}
            </div>
            {/* No check circle on its own row (30 Dec 2026, gaps review): "Payment received 🎉" says it. */}
            {/* A fixed-price plan (pass, pack, Warm-up) is not wallet money: show what was
                paid, not a "new balance" (21 Dec 2026). Wallet money: a celebration,
                the total rolls up, the bonus is shown (owner, 30 Dec 2026). */}
            {packProp ? (
              <>
                <h2 id="cf-topup-title" data-sound="success" className="cf-flow-title">Payment received</h2>
                <p className="cf-flow-sub"><strong>{money(packProp.price)}</strong> paid.</p>
              </>
            ) : (
              <>
                <p className="text-[15px] leading-[22px] font-medium text-ink-2">Payment received 🎉</p>
                <h2 id="cf-topup-title" data-sound="success" className="cf-flow-title mt-2 tabular-nums">
                  <RollingNumber text={money(done.credited + done.bonus)} rollIn />
                  <span className="block text-[20px] leading-7 tracking-normal text-ink-2" style={{ fontFamily: "var(--font-flow-body)" }}>in your wallet</span>
                </h2>
                {done.bonus > 0 ? (
                  <p className="cf-flow-sub">
                    You paid {money(done.credited)} and got{" "}
                    <span className="font-medium text-[oklch(42%_0.11_150)]">{money(done.bonus)} extra</span> on top.
                  </p>
                ) : null}
                {done.balance > done.credited + done.bonus + 0.5 ? (
                  <p className="cf-flow-hint mt-1">Total balance {money(done.balance)}.</p>
                ) : null}
              </>
            )}


            {/* The friendly name ask comes FIRST, right before "hop on" (owner, 30 Dec 2026). */}
            {askName && !nameDone ? (
              <AfterPayName india={isIndia && !isUsd} onDone={(n) => { setGreetName((n || "").split(" ")[0]); setNameDone(true); confettiBurst(); }} />
            ) : nextStep ? (
              <div className="mt-8">
                {nextStep.text ? <p className="mb-4 text-[15px] leading-[22px] text-ink">{nextStep.text}</p> : null}
                {nextStep.href ? (
                  <a href={nextStep.href} onClick={nextStep.onClick} className="cf-flow-btn">{nextStep.label}</a>
                ) : (
                  <button type="button" onClick={nextStep.onClick ?? onClose} className="cf-flow-btn">{nextStep.label}</button>
                )}
              </div>
            ) : (
              <div className="mt-8">
                {/* Celebratory, in the flow serif (owner, 30 Dec 2026). */}
                {greetName ? (
                  <p className="text-[30px] leading-[1.1] text-ink" style={{ fontFamily: "var(--font-flow-head)", letterSpacing: "var(--flow-head-track)" }}>
                    Nice to meet you, {greetName}!
                  </p>
                ) : null}
                {/* Broken into lines, bigger, filling the screen (owner, 30 Dec 2026). */}
                {/* One group: tight steps between the lines (30 Dec 2026, gaps review). */}
                <div className={`${greetName ? "mt-3" : ""} grid gap-1.5`}>
                  <p className="text-[24px] leading-8 font-medium text-ink">You&apos;re all set 🎉</p>
                  <p className="text-[20px] leading-7 text-ink">{onPhone ? "Hop onto your PC or Mac." : "Get Connect on this computer."}</p>
                  <p className="text-[20px] leading-7 text-ink-2">{forGpu ? `Your ${forGpu.name} workstation` : "Your GPU workstation"} is ready in under 2 minutes.</p>
                </div>
                {onPhone ? null : (
                  <Link href={downloadHref} className="cf-flow-btn mt-8">
                    {forGpu ? `Download Connect for your ${forGpu.name}` : "Download Connect"}
                  </Link>
                )}
                {leaving ? (
                  <p className="cf-flow-hint mt-3">
                    Taking you to the download page.{" "}
                    <button type="button" onClick={() => stopLeaving.current()} className="font-medium text-ink underline underline-offset-2">
                      Stay here
                    </button>
                  </p>
                ) : null}
              </div>
            )}
            {nameDone || !askName ? <p className="cf-flow-hint mt-6">Your invoice is in My Activity.</p> : null}

          </div>
        ) : (
          <>
            <div className="flex items-start gap-4">
              <div className="min-w-0 flex-1">
                {isFirstTopup && !packProp ? <FlowProgress current={3} gpuFlowOnly /> : null}
              </div>
              {closeBtn}
            </div>
            <h2 id="cf-topup-title" className="cf-flow-title">
              {stopped ? "Before you go" : offer || starter ? "Get started" : checkout != null ? "Checkout" : "Add funds"}
            </h2>
            {forGpu && !stopped ? (
              <p className="cf-flow-sub">For your {forGpu.name} workstation.{checkout != null ? "" : " Pay, then download Connect and start it."}</p>
            ) : null}

            {stopped ? (
              <div className="mt-6 max-sm:flex max-sm:flex-1 max-sm:flex-col">
                <WhatStoppedYou
                  topupId={stopped.topupId}
                  onRetry={() => { setStopped(null); setError(""); }}
                  onClose={onClose}
                />
              </div>
            ) : config && !config.enabled ? (
              <p className="cf-flow-sub">
                Online payment is off right now. Email{" "}
                <a className="break-all font-medium text-ink underline underline-offset-2" href="mailto:support@coreframecloud.com">
                  support@coreframecloud.com
                </a>{" "}
                and we&apos;ll add the funds within one business day.
              </p>
            ) : countryRequired ? (
              // No billing country on the account yet. It is chosen once, here,
              // before the first top-up, and it fixes the account's currency:
              // India is billed in rupees with GST, anywhere else in US dollars.
              <>
                <p className="cf-flow-sub">This sets your currency for good: rupees in India, US dollars elsewhere.</p>
                <div className="mt-7">{countryField(countries)}</div>
                {errorLine}
                {askIndia && ipCountry ? (
                  <div className="mt-5">
                    <p className="cf-flow-note">{ipMismatchMessage(ipCountry)}</p>
                    <button type="button" onClick={() => saveCountry(true)} disabled={savingCountry} aria-busy={savingCountry || undefined} className="cf-flow-btn mt-4">
                      {savingCountry ? "Saving" : "Continue in US dollars"}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setAskIndia(false); setCountryIso(""); setCountryTouched(true); }}
                      className="cf-flow-link mt-1"
                    >
                      Change my country
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={() => saveCountry()} disabled={savingCountry || !countryIso} aria-busy={savingCountry || undefined} className="cf-flow-btn mt-5">
                    {savingCountry ? "Saving" : "Continue"}
                  </button>
                )}
              </>
            ) : (
              <>
                {justFixedUsd && <p className="cf-flow-sub">Your account is billed in US dollars.</p>}

                {/* Start small or add funds (owner, 6 Dec 2026): every number on the pack card is the API's. */}
                {offer || starter ? (
                  <section className="mt-7 min-w-0" aria-label="How to start">
                    <div role="radiogroup" aria-label="How to start" className="grid grid-cols-1 gap-2">
                      <div className="relative min-w-0">
                        <button
                          type="button"
                          role="radio"
                          aria-checked={choosingPack}
                          onClick={() => choose("pack")}
                          className={`cf-flow-tile w-full gap-1 !px-4 !py-3.5 ${offer && !starter ? "pb-11!" : ""}`}
                        >
                          <span className="flex items-baseline justify-between gap-3">
                            <b>{starter ? WARM_UP_NAME : "Start small"}</b>
                            <b>{money((starter ?? offer)!.price)}</b>
                          </span>
                          {/* Facts, not sentences (owner, 30 Dec 2026): every number is the API's.
                              Folded to one row while Add funds is chosen, so Pay stays in view. */}
                          {!choosingPack ? (
                            /* Folded: one quiet line of facts, so the tile is not an empty box (owner, 30 Dec 2026). */
                            starter ? (
                              <span className="mt-1 text-[13px] leading-5 text-ink-3">
                                {[`${starter.minutes} min`, shortGpu(starter.gpu_name), starter.disk_included && starter.disk_gb ? `${starter.disk_gb} GB disk` : null].filter(Boolean).join(" · ")}
                              </span>
                            ) : null
                          ) : starter ? (
                            <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                              {[
                                `${starter.minutes} min`,
                                shortGpu(starter.gpu_name),
                                starter.disk_included && starter.disk_gb ? `${starter.disk_gb} GB disk` : null,
                                `Use within ${starter.days} days`,
                              ].filter(Boolean).map((f) => <span key={f as string} className="cf-flow-chip">{f}</span>)}
                              <span className="cf-flow-chip cf-flow-chip-tag">{starterLimitedLine(starter)}</span>
                            </span>
                          ) : offer ? (
                            <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                              <span className="cf-flow-chip">{packHoursLine(offer)}</span>
                              <span className="cf-flow-chip">{offer.disk_gb} GB disk</span>
                              <span className="cf-flow-chip">{offer.days} days</span>
                              {packAdobe(offer) ? <span className="cf-flow-chip">Adobe apps</span> : null}
                              <span className="cf-flow-chip cf-flow-chip-tag">New accounts, once</span>
                            </span>
                          ) : null}
                        </button>
                        {/* Outside the radio (no button inside a button), drawn on the tile. */}
                        {offer ? <PackIncluded offer={offer} currency={currency} className="absolute bottom-1 left-4" /> : null}
                      </div>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={!choosingPack}
                        onClick={() => choose("funds")}
                        className="cf-flow-tile w-full gap-1 !px-4 !py-3.5"
                      >
                        <span className="flex items-baseline justify-between gap-3">
                          <b>Add funds</b>
                          {config ? <span className="text-[15px] tabular-nums text-ink-2">from <b className="text-[15px]!">{money(config.min_topup_rupees)}</b></span> : null}
                        </span>
                        <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {intro && introPct ? <span className="cf-flow-chip cf-flow-chip-bonus">+{introPct}% on first top-up</span> : null}
                          <span className="cf-flow-chip">Billed per minute</span>
                        </span>
                      </button>
                    </div>
                    {choosingPack && offer && packCards(offer).length > 1 ? (
                      <div role="radiogroup" aria-label="GPU for the pack hours" className="mt-3 flex flex-wrap gap-2">
                        {packCards(offer).map((c) => {
                          const on = c.profile_slug === packOnCard(offer, packSlug).profile_slug;
                          return (
                            <button
                              key={c.profile_slug}
                              type="button"
                              role="radio"
                              aria-checked={on}
                              onClick={() => setPackSlug(c.profile_slug)}
                              className="cf-flow-tile !min-h-11 !flex-row items-center !py-0 text-[14px] font-medium tabular-nums"
                            >
                              {c.gpu_name} · {c.hours} h
                            </button>
                          );
                        })}
                      </div>
                    ) : null}
                  </section>
                ) : null}

                {/* Amount: tiles, or one field in the minimal step. */}
                {showAmount ? (
                  <section className="mt-7 min-w-0" aria-labelledby="cf-topup-step-amount">
                    <div className="mb-3 flex items-baseline justify-between gap-3">
                      <h3 id="cf-topup-step-amount" className="text-[13px] leading-4 font-medium text-ink">
                        {compactAmountHead && pack ? pack.label : "Amount"}
                      </h3>
                      <span className="text-[13px] leading-4 text-ink-3">{compactAmountHead ? money(paying) : isUsd ? "" : "GST included"}</span>
                    </div>
                    {compact ? (
                      fixedAmount ? null : <div className="min-w-0">{amountInput(true)}</div>
                    ) : (
                      <fieldset className="min-w-0">
                        <legend className="sr-only">Amount</legend>
                        <div className="grid grid-cols-3 gap-2 pt-1">
                          {presets.map((p) => {
                            const selected = !isOther && amount === String(p);
                            const note = cardNote(p);
                            const recommended = p === recommendedAmount;
                            return (
                              <button
                                key={p}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => { setOtherMode(false); pickAmount(p, true); }}
                                className="cf-flow-tile"
                              >
                                {recommended && note ? <span className="cf-flow-tag">Best value</span> : null}
                                <b>{money(p)}</b>
                                <small data-bonus={note ? "" : undefined}>{note || "\u00a0"}</small>
                              </button>
                            );
                          })}
                          <button
                            type="button"
                            aria-pressed={isOther}
                            onClick={() => { setOtherMode(true); setError(""); }}
                            className={`cf-flow-tile ${presets.length % 3 === 1 ? "col-span-2" : presets.length % 3 === 0 ? "col-span-3" : ""}`}
                          >
                            <b>Other</b>
                            <small>Any amount</small>
                          </button>
                        </div>
                        {isOther && <div className="mt-3">{amountInput(otherMode)}</div>}
                      </fieldset>
                    )}
                    {newYear ? (
                      <NewYearOfferNote
                        offer={newYear}
                        currency={currency}
                        onPick={(v) => { setOtherMode(false); pickAmount(v, true); }}
                        className="mt-4"
                      />
                    ) : null}
                  </section>
                ) : null}

                {/* The code (5 Dec 2026): rupee accounts only, behind a quiet link. */}
                {showCode && config ? (
                  config.coupon ? (
                    <p className="cf-flow-note mt-5" role="status">
                      Code <span className="font-medium tracking-[0.02em] text-ink">{config.coupon.code}</span>{" "}
                      {config.coupon.active
                        ? `applied: ${config.coupon.first_percent}% extra on your first top-up and ${config.coupon.second_percent}% on your second within 30 days, each up to ${money(config.coupon.first_cap)}.`
                        : "has ended, so the usual bonuses apply."}
                    </p>
                  ) : codeOpen ? (
                    <div className="mt-5 min-w-0">
                      <label htmlFor="cf-topup-code" className={labelCls}>Code</label>
                      <div className="flex gap-2">
                        <input
                          id="cf-topup-code"
                          value={codeText}
                          onChange={(e) => { setCodeText(e.target.value.toUpperCase()); setCodeError(""); }}
                          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyCode(); } }}
                          autoCapitalize="characters"
                          autoComplete="off"
                          maxLength={40}
                          aria-invalid={Boolean(codeError)}
                          className={`${fieldCls} uppercase tracking-[0.04em]`}
                        />
                        <button
                          type="button"
                          onClick={() => applyCode()}
                          disabled={codeBusy}
                          aria-busy={codeBusy || undefined}
                          className="cf-flow-btn cf-flow-btn-quiet w-auto shrink-0"
                        >
                          Apply
                        </button>
                      </div>
                      {codeError ? <p className="cf-flow-error" role="alert">{codeError}</p> : <p className={helperCls}>For new accounts, before the first top-up</p>}
                    </div>
                  ) : null
                ) : null}

                {/* Billing, folded to one line (owner, 30 Dec 2026). */}
                {/* The links are 44px tap targets, so the row already carries ~12px of air above and
                    below; on a phone the free height goes here, pinning the order to the bottom. */}
                <section className="mt-3 min-w-0 max-sm:mb-auto" aria-label="Billing">
                  <div className="flex flex-wrap items-center gap-x-4 text-[13px] leading-5 text-ink-2">
                    {countryName && !showCountry ? (
                      <button type="button" onClick={() => setCountryOpen(true)} className="cf-flow-link text-[13px]!" aria-label={`Billed to ${countryName}. Change the country`}>
                        Billed to&nbsp;<span className="text-ink">{countryName}</span>
                      </button>
                    ) : null}
                    {showGst && gstAvailable && !gst.wanted ? (
                      <button type="button" onClick={() => setGstSignal((n) => n + 1)} className="cf-flow-link text-[13px]!">GST invoice for my company</button>
                    ) : null}
                    {/* Not on a first payment when the name is asked right after it (owner, 30 Dec 2026: repetitive). */}
                    {!addrOpen && !(gst.wanted && showGst) && !(isFirstTopup && !(user?.full_name || "").trim()) ? (
                      <button type="button" onClick={() => setAddrOpen(true)} className="cf-flow-link text-[13px]!">Add name and address</button>
                    ) : null}
                    {showCode && config && !config.coupon && !codeOpen ? (
                      <button type="button" onClick={() => setCodeOpen(true)} className="cf-flow-link text-[13px]!">Have a code?</button>
                    ) : null}
                  </div>

                  {showCountry || needState ? (
                    <div className={`mt-3 grid grid-cols-1 gap-4 ${needState && showCountry ? "sm:grid-cols-[3fr_2fr] sm:gap-x-3" : ""}`}>
                      {showCountry ? countryField(countryOptions) : null}
                      {needState && stateField}
                    </div>
                  ) : null}

                  {/* Always mounted, so an already verified company gets its GST invoice by default. */}
                  {showGst ? (
                    <div hidden={!gst.wanted && gstSignal === 0}>
                      <GstInvoiceFields
                        fieldCls={fieldCls}
                        labelCls={labelCls}
                        helperCls={helperCls}
                        onChange={onGstChange}
                        wantSignal={gstSignal}
                        onAvailable={setGstAvailable}
                      />
                    </div>
                  ) : null}

                  {addrOpen && !(gst.wanted && showGst) ? (
                    <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-4">
                      <div className="col-span-2">
                        <label htmlFor="cf-topup-name" className={labelCls}>Name on invoice</label>
                        <input id="cf-topup-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={fieldCls} />
                      </div>
                      <div>
                        <label htmlFor="cf-topup-city" className={labelCls}>City</label>
                        <input id="cf-topup-city" value={city} onChange={(e) => setCity(e.target.value)} autoComplete="address-level2" className={fieldCls} />
                      </div>
                      <div>
                        <label htmlFor="cf-topup-pin" className={labelCls}>{isIndia ? "PIN code" : "Postal code"}</label>
                        <input
                          id="cf-topup-pin"
                          value={pincode}
                          onChange={(e) => { setPincode(e.target.value); setError(""); }}
                          inputMode={isIndia ? "numeric" : "text"}
                          maxLength={isIndia ? 6 : 12}
                          autoComplete="postal-code"
                          className={`${fieldCls} tabular-nums`}
                        />
                      </div>
                    </div>
                  ) : null}
                </section>

                {/* The receipt and Pay: the one yellow on the screen. */}
                <div className="mt-3 border-t border-[var(--flow-line)] pt-5" aria-label="Your order">
                  {payGet}
                  {detail ? <p className="mt-1 text-right text-[12.5px] leading-[18px] text-ink-3">{detail}</p> : null}
                  {errorLine}
                  <button
                    ref={payRef}
                    type="button"
                    onClick={pay}
                    disabled={payDisabled}
                    aria-busy={busy || undefined}
                    data-cf-cta={checkout != null ? "checkout_pay" : undefined}
                    className="cf-flow-btn cf-flow-btn-pay mt-4"
                  >
                    <span className="tabular-nums">{busy ? "Opening payment" : `Pay ${money(Number(amount || 0) || 0)}`}</span>
                    {!busy ? (
                      <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 8h10M9 4l4 4-4 4" />
                      </svg>
                    ) : null}
                  </button>
                  <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[12.5px] leading-[18px] text-ink-3">
                    <svg aria-hidden width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="7" width="10" height="7" rx="1.5" />
                      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
                    </svg>
                    {trustLine}
                  </p>
                </div>

                {/* While the receipt's Pay is off screen: the total and Pay. */}
                {barOn ? (
                  <div className="sticky bottom-0 z-10 -mx-5 mt-4 border-t border-[var(--flow-line)] bg-paper/95 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:-mx-8 sm:px-8 sm:pb-4">
                    <div className="flex items-center gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] leading-4 text-ink-3">{pack ? pack.label : bonusNow > 0 ? `Wallet gets ${bonusMoney(paying + bonusNow, currency)}` : "You pay"}</p>
                        <p className="cf-flow-amount text-[20px] leading-7 text-ink">{money(Number(amount || 0) || 0)}</p>
                      </div>
                      <button type="button" onClick={pay} disabled={payDisabled} className="cf-flow-btn cf-flow-btn-pay w-auto shrink-0 gap-3">
                        Pay
                        <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 8h10M9 4l4 4-4 4" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </>
        )}
      </div>
      {/* Desktop, first payment (owner, 30 Dec 2026): the sign-up walkthrough keeps playing beside the
          pay and name steps, from where it got to on the sign-up page. */}
      {isFirstTopup ? (
        <div className="ml-8 hidden self-center lg:block" onClick={(e) => e.stopPropagation()}>
          <ExplainerVideo
            video="first"
            currency={currency}
            where="topup_first"
            preload="metadata"
            widthClass="max-w-none lg:w-[min(420px,calc((100dvh-96px)*0.5625))]"
            caption="What happens next · 75 sec"
          />
        </div>
      ) : null}
    </div>
  );
}
