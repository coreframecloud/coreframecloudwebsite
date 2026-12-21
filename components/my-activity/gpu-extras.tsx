"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { API_BASE } from "@/lib/api-base";
import { apiFetch } from "@/lib/session";
import { formatMoney, parseCurrency, type Currency } from "@/lib/money";
import { errorText, jsonBody, readJson } from "@/lib/team";
import {
  passDiskCost,
  passDiskOptions,
  passDiskTerms,
  passHours,
  windowLabel,
  type BlockOffer,
  type BlockOfferPack,
  type BlockPack,
  type Booking,
} from "@/lib/block-bookings";
import Link from "next/link";
import { LICENCE_END_REMINDER, LICENCE_HELP_LINK_TEXT, LICENCE_HELP_PATH } from "@/lib/licence-notice";
import { PassesPicker } from "@/components/pricing/passes-picker";
import { confettiBurst } from "@/lib/confetti";
import { keepLine, PACK_NAME, packCards, packOnCard, packSummary, type ProjectPackOffer } from "@/lib/project-pack";
import { starterHeadline, starterLimitedLine, WARM_UP_NAME, type StarterOffer } from "@/lib/starter-offer";
import { chipClass } from "@/lib/ui-states";
import { diskSizeNote } from "@/lib/disk-adobe";

/**
 * My Activity: the GPU extras (gpu-product-1110, 11 Nov 2026).
 *
 * One read of GET /customer/gpu-extras feeds three optional cards: the licence
 * statement (item 3), the GPU passes (item 5; Steady / Pro / Studio since
 * 21 Dec 2026; earlier passes show from their own label until they end). Each card renders only when the API returns its
 * section (each is behind its own API flag). A failed, 404 or malformed read
 * renders nothing at all, so the page is exactly as it was before.
 */

export type LicenceExtra = {
  statement: string;
  short: string;
  preinstalled: string[];
  byol_examples: string[];
  end_reminder: string;
  help_url: string;
};

type AllowanceTier = { name: string; min_paid: number; extra_working_disk_gb: number };

export type StorageAllowance = {
  basis: "lifetime" | "trailing" | string;
  window_days: number;
  paid_total: number;
  currency: string;
  tier: AllowanceTier | null;
  next_tier: (AllowanceTier & { remaining: number }) | null;
  tiers: AllowanceTier[];
  extra_working_disk_gb: number;
  applies_to: string;
  note: string;
};

export type BlockBookingsExtra = {
  terms: string[];
  packs: BlockPack[];
  offers: BlockOffer[];
  active: Booking[];
};

export type GpuExtras = {
  currency: string;
  licence: LicenceExtra | null;
  storage_allowance: StorageAllowance | null;
  block_bookings: BlockBookingsExtra | null;
  /** Small project pack (5 Dec 2026): only for an account that may buy it, or has one. */
  project_pack?: ProjectPackOffer | null;
  /** Starter offer (21 Dec 2026): only for an account that may buy it, or has one. */
  starter_offer?: StarterOffer | null;
  user_timer_enabled?: boolean;
  inapp_funding_warnings?: boolean;
};

/** Reads /customer/gpu-extras once signed in; null on any failure. */
async function fetchGpuExtras(): Promise<GpuExtras | null> {
  try {
    const r = await apiFetch(`${API_BASE}/customer/gpu-extras`, { cache: "no-store" });
    const body = r.ok ? ((await r.json()) as GpuExtras | null) : null;
    return body && typeof body === "object" ? body : null;
  } catch {
    return null;
  }
}

export function useGpuExtras(signedIn: boolean): { extras: GpuExtras | null; reload: () => Promise<void> } {
  const [extras, setExtras] = useState<GpuExtras | null>(null);
  const reload = useCallback(async () => {
    setExtras(await fetchGpuExtras());
  }, []);
  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    fetchGpuExtras().then((x) => {
      if (live) setExtras(x);
    });
    return () => {
      live = false;
    };
  }, [signedIn]);
  return { extras, reload };
}

function localDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

/* ── Licence ─────────────────────────────────────────────────────────────── */

export function LicenceCard({ licence }: { licence: LicenceExtra | null | undefined }) {
  if (!licence || typeof licence.statement !== "string") return null;
  // Reference text (owner, 1 Dec 2026): the last block on the page, small and compact.
  return (
    <section className="cf-glass px-5 py-4" aria-labelledby="licence-heading">
      <h2 id="licence-heading" className="text-[14px] font-semibold text-ink">Software and licences</h2>
      <p className="mt-1.5 text-[13px] leading-5 break-words text-ink-2">{licence.statement}</p>
      {/* Sessions are ended in Connect, not here, so the reminder sits with
          the statement rather than beside an End button. */}
      <p className="mt-1.5 text-[13px] leading-5 text-ink-2">{licence.end_reminder || LICENCE_END_REMINDER}</p>
      <Link href={licence.help_url || LICENCE_HELP_PATH} className="mt-1 inline-flex min-h-9 items-center text-[13px] text-blue underline underline-offset-4">
        {LICENCE_HELP_LINK_TEXT}
      </Link>
    </section>
  );
}

/* ── GPU passes ──────────────────────────────────────────────────────────── */

type Pick = { offer: BlockOffer; pack: BlockOfferPack };

export function PassesCard({
  bookings,
  currency,
  onBought,
  onTopUp,
  hasDisk = false,
}: {
  bookings: BlockBookingsExtra | null | undefined;
  currency: string | null | undefined;
  onBought: () => void;
  /** Opens checkout for this amount when the wallet's paid credit is short
   *  (402); `resume` reopens this pass's confirm step once the money is in. */
  onTopUp?: (amount: number, resume: () => void) => void;
  /** The customer already has My disk: no disk add-on in the confirm step. */
  hasDisk?: boolean;
}) {
  // My disk with the pass (owner, 1 Dec 2026): ticked only when it is free.
  const [withDisk, setWithDisk] = useState(false);
  const [diskSize, setDiskSize] = useState<number | null>(null);
  // 409 from the API: the customer already has a disk; stop offering "add".
  const [diskRefused, setDiskRefused] = useState(false);
  const [prefer, setPrefer] = useState<string | undefined>(undefined);
  const [pick, setPick] = useState<Pick | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [short, setShort] = useState(false);
  const askedRef = useRef(false);

  // /pricing links here with ?pass=<profile_slug>.<pack key>: open that pass's
  // confirmation once the offers have loaded (owner, 1 Dec 2026: the pricing
  // cards must lead to a purchase).
  useEffect(() => {
    if (askedRef.current || !bookings?.offers) return;
    const want = new URLSearchParams(window.location.search).get("pass");
    if (!want) return;
    askedRef.current = true;
    const dot = want.lastIndexOf(".");
    const slug = want.slice(0, dot);
    const key = want.slice(dot + 1);
    const offer = bookings.offers.find((o) => o.profile_slug === slug);
    const pack = offer?.packs?.find((p) => p.key === key);
    if (offer && pack) {
      setPrefer(offer.profile_slug);
      setWithDisk(Boolean(pack.disk?.included));
      setDiskSize(null);
      setPick({ offer, pack });
      document.getElementById("passes")?.scrollIntoView({ block: "start" });
    }
  }, [bookings]);
  const [done, setDone] = useState<string | null>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!pick) return;
    confirmRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) setPick(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pick, busy]);

  if (!bookings || !Array.isArray(bookings.offers)) return null;
  const cur: Currency = parseCurrency(currency) ?? "INR";
  const active = (bookings.active ?? []).filter((b) => b.status === "active");
  const offers = bookings.offers.filter((o) => Array.isArray(o.packs) && o.packs.length > 0);
  const terms = bookings.terms ?? [];
  const ownDisk = Boolean(pick?.offer.my_disk) || hasDisk || diskRefused;
  const diskOpts = pick && !ownDisk ? passDiskOptions(pick.pack.disk) : [];
  const diskOpt = diskOpts.find((o) => o.size_gb === diskSize) ?? diskOpts[0] ?? null;
  const diskCost = pick ? passDiskCost(pick.pack.disk, diskOpt) : null;
  const diskOn = withDisk && diskCost != null && diskOpt != null;
  // A pass that includes My disk (Studio) on a card where the customer has one extends it, free.
  const extendsDisk = Boolean(pick?.offer.my_disk && pick.pack.disk?.included);
  const total = pick ? pick.pack.price + (diskOn ? diskCost ?? 0 : 0) : 0;
  if (!offers.length && !active.length) return null;

  const buy = async () => {
    if (!pick) return;
    setBusy(true);
    setError(null);
    setShort(false);
    try {
      const res = await apiFetch(
        `${API_BASE}/gpu-bookings`,
        jsonBody("POST", {
          profile_slug: pick.offer.profile_slug,
          pack: pick.pack.key,
          ...(diskOn && diskOpt ? { with_disk: { size_gb: diskOpt.size_gb } } : {}),
        }),
      );
      const body = await readJson(res);
      if (!res.ok) {
        if (res.status === 409 && diskOn) {
          setDiskRefused(true);
          setWithDisk(false);
        }
        setShort(res.status === 402);
        setError(errorText(body, "The pass could not be bought. Please try again."));
        return;
      }
      const d = (body as { disk?: { action?: string; size_gb?: number } | null } | null)?.disk ?? null;
      const diskNote =
        d?.action === "extended"
          ? " Your My disk is included for 30 more days."
          : d?.action === "created"
            ? ` My disk ${d.size_gb ?? diskOpt?.size_gb ?? ""} GB is being set up.`
            : "";
      setDone(`${pick.pack.label} for ${pick.offer.profile_name} bought. It applies from your next launch in Connect.${diskNote}`);
      setPick(null);
      confettiBurst();
      onBought();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="passes" className="cf-glass min-w-0 scroll-mt-20 p-4 sm:p-5" aria-labelledby="passes-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id="passes-heading" className="font-heading text-[20px] leading-7 font-medium text-ink">Passes</h2>
        {offers.length ? <span className="text-[13px] text-ink-3">Hours up front, at a lower rate</span> : null}
      </div>

      {active.length ? (
        <ul className="mt-4 space-y-2">
          {active.map((b) => {
            const used = b.hours > 0 ? Math.min(1, Math.max(0, (b.hours - b.hours_left) / b.hours)) : 0;
            return (
              <li key={b.id} className="cf-glass-inset px-4 py-3">
                {/* Owner 9 Dec 2026: the hours in big type, the rest small beside them. */}
                <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-ink">
                  <b className="font-display text-[32px] leading-none font-bold tabular-nums">{passHours(b.hours_left)}</b>
                  <span className="text-[14px] text-ink-2">
                    left from your {b.label} · {b.profile_name.replace(/^NVIDIA\s+(GeForce\s+)?/, "")}
                    <span className="tabular-nums"> · until {localDateTime(b.expires_at)}</span>
                  </span>
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10" aria-hidden="true">
                  <div className="h-full rounded-full bg-blue" style={{ width: `${Math.max(2, (1 - used) * 100)}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

      {done ? (
        <p className="mt-4 rounded-cf border border-blue/25 bg-blue-soft px-3 py-2 text-[13px] leading-5 break-words text-blue" role="status">
          {done}
        </p>
      ) : null}

      {offers.length ? (
        <div className="mt-3">
          <PassesPicker
            key={prefer ?? "default"}
            offers={offers}
            currency={cur}
            preferSlug={prefer}
            bare
            onBuy={(o, p) => {
              setError(null);
              setDone(null);
              setWithDisk(Boolean(p.disk?.included));
              setDiskSize(null);
              setPick({ offer: o, pack: p });
            }}
          />
        </div>
      ) : null}

      {terms.length ? (
        <details className="group mt-2">
          <summary className="inline-flex min-h-9 cursor-pointer list-none items-center gap-1.5 text-[13px] font-medium text-ink-2 underline decoration-rule-strong underline-offset-4 hover:text-ink [&::-webkit-details-marker]:hidden">
            Pass terms
            <span aria-hidden="true" className="transition-transform group-open:rotate-90 motion-reduce:transition-none">›</span>
          </summary>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[13px] leading-5 text-ink-2">
            {terms.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </details>
      ) : null}

      {/* Portalled to <body>: the card is a .cf-glass (backdrop-filter), which
          would otherwise become the containing block of this fixed overlay. */}
      {pick ? createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-stretch justify-center overflow-y-auto overscroll-contain bg-ink/30 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => !busy && setPick(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="pass-confirm-title"
        >
          {/* Form spacing system (owner, 30 Oct 2026): title → subtitle 8,
              subtitle → content 24, blocks 20, last block → buttons 24. */}
          <div
            className="cf-glass bg-paper min-h-dvh w-full overflow-y-auto p-5 max-sm:rounded-none max-sm:border-0 max-sm:bg-paper max-sm:shadow-none sm:min-h-0 sm:max-h-[calc(100dvh-2rem)] sm:max-w-lg sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="pass-confirm-title" className="font-heading text-[24px] leading-8 font-medium text-ink">
              Buy the {pick.pack.label}?
            </h2>
            <p className="mt-2 text-[15px] leading-6 text-ink-2">{pick.offer.profile_name}</p>

            <div className="mt-6 flex flex-col gap-5">
              <div className="cf-glass-inset px-4 py-3">
                <p className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-display text-3xl font-bold tabular-nums text-ink">{formatMoney(pick.pack.price, cur)}</span>
                  {pick.pack.list_price > pick.pack.price ? (
                    <s className="text-[15px] tabular-nums text-ink-3">{formatMoney(pick.pack.list_price, cur)}</s>
                  ) : null}
                </p>
                <p className="mt-1 text-[14px] leading-5 text-ink-2">
                  {passHours(pick.pack.hours)} to use within {windowLabel(pick.pack.window_hours)} of buying · paid from your wallet now
                </p>
              </div>
              {extendsDisk ? (
                <p className="rounded-[14px] border border-rule bg-paper px-4 py-3 text-[14px] leading-5 font-medium text-ink">
                  Your My disk is included for {pick.pack.disk?.included_days ?? 30} more days.
                </p>
              ) : diskCost != null && diskOpt && pick.pack.disk ? (
                <div className="rounded-[14px] border border-rule bg-paper px-4 py-3 has-[:checked]:border-ink has-[:checked]:ring-1 has-[:checked]:ring-ink">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 accent-[var(--color-ink)]"
                      checked={withDisk}
                      onChange={(e) => setWithDisk(e.target.checked)}
                      data-cf-cta="my_activity_pass_disk"
                    />
                    <span className="min-w-0">
                      <span className="block text-[15px] font-semibold text-ink">
                        {pick.pack.disk.included ? `My disk ${diskOpt.size_gb} GB, included` : `Add My disk ${diskOpt.size_gb} GB`}
                        {!pick.pack.disk.included ? (
                          <span className="font-normal text-ink-2"> · {formatMoney(diskCost, cur)}</span>
                        ) : null}
                      </span>
                      <span className="mt-0.5 block text-[13px] leading-5 text-ink-2">
                        Your own Windows: apps, settings and files stay. {passDiskTerms(pick.pack.disk, diskOpt, cur)}
                      </span>
                    </span>
                  </label>
                  {withDisk && diskOpts.length > 1 ? (
                    <div className="mt-3 flex flex-wrap gap-2 pl-7" role="radiogroup" aria-label="Disk size">
                      {diskOpts.map((o) => {
                        const on = o.size_gb === diskOpt.size_gb;
                        return (
                          <button
                            key={o.size_gb}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            onClick={() => setDiskSize(o.size_gb)}
                            className={`${chipClass(on)} min-h-9 rounded-full px-3 text-[13px] tabular-nums`}
                          >
                            {o.size_gb} GB · {formatMoney(passDiskCost(pick.pack.disk, o) ?? o.price, cur)}
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                  {withDisk || pick.pack.disk.included ? (
                    <p className="mt-2 pl-7 text-[13px] leading-5 text-ink-2">
                      {diskSizeNote(diskOpt.size_gb, diskOpts.map((o) => o.size_gb), diskOpt.size_note, diskOpt.adobe)}
                    </p>
                  ) : null}
                </div>
              ) : null}
              {terms.length ? (
                <ul className="list-disc space-y-1 pl-5 text-[14px] leading-6 text-ink-2">
                  {terms.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              ) : null}
            </div>

            {error ? (
              <p className="mt-1 rounded-cf border border-destructive/30 bg-destructive/5 px-3 py-2 text-[13px] leading-5 break-words text-destructive" role="alert">
                {error}
              </p>
            ) : null}

            <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
              {short && onTopUp ? (
                <button
                  type="button"
                  className="cf-btn-primary min-h-[44px] w-full sm:w-auto"
                  onClick={() => {
                    const again = pick;
                    setShort(false);
                    setError(null);
                    setPick(null);
                    onTopUp(total, () => {
                      setError(null);
                      setPick(again);
                    });
                  }}
                >
                  Top up {formatMoney(total, cur)} first
                </button>
              ) : null}
              {short && onTopUp ? null : (
              <button
                ref={confirmRef}
                type="button"
                className="cf-btn-primary min-h-[44px] w-full sm:w-auto"
                disabled={busy}
                onClick={() => void buy()}
                data-cf-cta="my_activity_pass_confirm"
              >
                {busy ? "Buying…" : `Buy for ${formatMoney(total, cur)}`}
              </button>
              )}
              <button
                type="button"
                className="cf-btn-secondary min-h-[44px] w-full sm:w-auto"
                disabled={busy}
                onClick={() => setPick(null)}
              >
                Not now
              </button>
            </div>
          </div>
        </div>,
        document.body,
      ) : null}
    </section>
  );
}

/* ── Small project pack (5 Dec 2026) ────────────────────────────────────── */

export function ProjectPackCard({
  pack,
  onBuy,
  onChanged,
  onTopUp,
}: {
  pack: ProjectPackOffer | null | undefined;
  /** Opens the checkout for the pack (the top-up dialog in pack mode). */
  onBuy: (offer: ProjectPackOffer) => void;
  onChanged: () => void;
  /** Wallet short for "Keep your project": top up this much, then `resume`. */
  onTopUp?: (amount: number, resume: () => void) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [short, setShort] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  // The card for the pack's hours (owner, 8 Dec 2026): the cheapest first (the API's order).
  const [cardSlug, setCardSlug] = useState<string | null>(null);
  const askedRef = useRef(false);

  // /pricing links here with ?pack=1 (and &card=<slug>): open the checkout once the offer loads.
  useEffect(() => {
    if (askedRef.current || !pack?.eligible || pack.mine) return;
    const q = new URLSearchParams(window.location.search);
    if (q.get("pack") !== "1") return;
    askedRef.current = true;
    const want = q.get("card");
    if (want) setCardSlug(want);
    document.getElementById("project-pack")?.scrollIntoView({ block: "start" });
    onBuy(packOnCard(pack, want));
  }, [pack, onBuy]);

  if (!pack || typeof pack.price !== "number") return null;
  const cur: Currency = parseCurrency(pack.currency) ?? "INR";
  const mine = pack.mine ?? null;
  const cards = packCards(pack);
  const onCard = packOnCard(pack, cardSlug);

  const keep = async () => {
    setBusy(true);
    setError(null);
    setShort(false);
    try {
      const res = await apiFetch(`${API_BASE}/customer/project-pack/keep`, jsonBody("POST", {}));
      const body = await readJson(res);
      if (!res.ok) {
        setShort(res.status === 402);
        const d = (body as { detail?: { message?: string } } | null)?.detail;
        setError(d?.message || errorText(body, "The disk could not be kept. Please try again."));
        return;
      }
      setDone("Your project is kept. The disk now renews monthly from your wallet.");
      confettiBurst();
      onChanged();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const keepButton = mine?.can_keep ? (
    <div className="mt-4 flex flex-col gap-2 sm:flex-row">
      {short && onTopUp ? (
        <button
          type="button"
          className="cf-btn-primary min-h-[44px] w-full sm:w-auto"
          onClick={() => {
            setShort(false);
            setError(null);
            onTopUp(mine.keep_price, () => void keep());
          }}
        >
          Top up, then keep it
        </button>
      ) : (
        <button
          type="button"
          className="cf-btn-primary min-h-[44px] w-full sm:w-auto"
          disabled={busy}
          onClick={() => void keep()}
          data-cf-cta="my_activity_pack_keep"
        >
          {busy ? "Keeping…" : `Keep your project · ${formatMoney(mine.keep_price, cur)}`}
        </button>
      )}
    </div>
  ) : null;

  return (
    <section id="project-pack" className="cf-glass flex min-w-0 scroll-mt-20 flex-col p-4 sm:p-5" aria-labelledby="project-pack-heading">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 id="project-pack-heading" className="font-heading text-[20px] leading-7 font-medium text-ink">{PACK_NAME}</h2>
        {!mine ? (
          <span className="inline-flex h-6 items-center rounded-full border border-rule bg-paper px-2.5 text-[12px] font-semibold text-ink-2">
            New accounts, once
          </span>
        ) : null}
      </div>

      {mine ? (
        <div className="mt-3 flex flex-col gap-3">
          {mine.activating ? (
            <p className="text-[14px] leading-6 text-ink-2" role="status">
              Payment received. Your pack is being set up; this page updates in a minute or two.
            </p>
          ) : mine.status === "active" ? (
            <div className="cf-glass-inset px-4 py-3">
              {/* Owner 9 Dec 2026: the hours in big type, the rest small beside them. */}
              <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-ink">
                <b className="font-display text-[32px] leading-none font-bold tabular-nums">{passHours(mine.hours_left)}</b>
                <span className="text-[14px] text-ink-2">
                  left from your session pack on the {mine.gpu_name || "RTX 5080"}
                  {mine.expires_at ? <span className="tabular-nums"> · until {localDateTime(mine.expires_at)}</span> : null}
                </span>
              </p>
              <p className="mt-1 text-[14px] leading-5 text-ink-2">
                My disk {mine.disk_gb} GB is yours until then. After that it is locked, not deleted: keep your project for{" "}
                {keepLine(mine, cur)}.
              </p>
            </div>
          ) : mine.kept ? (
            <p className="text-[14px] leading-6 text-ink-2">
              Your pack has ended and your project is kept: My disk renews monthly from your wallet.
            </p>
          ) : mine.disk_removed ? (
            <p className="text-[14px] leading-6 text-ink-2">
              Your pack has ended and its disk was not kept, so it has been removed. You can set up a new disk any time.
            </p>
          ) : (
            <p className="rounded-cf border border-rule bg-paper px-4 py-3 text-[14px] leading-6 text-ink">
              <b className="font-semibold">{PACK_NAME} has ended and your disk is locked.</b> Nothing on it is deleted yet.
              Keep your project{mine.keep_until ? ` before ${localDateTime(mine.keep_until)}` : ""} for {keepLine(mine, cur)},
              or it is deleted.
            </p>
          )}
          {keepButton}
        </div>
      ) : (
        // A tile (8 Dec 2026): card chips, one line, the price and Buy; the
        // full terms fold under "What's included" so the tile stays short.
        <div className="mt-3 flex flex-1 flex-col">
          {cards.length > 1 ? (
            <div role="radiogroup" aria-label="GPU for the pack hours" className="flex flex-wrap gap-2">
              {cards.map((c) => {
                const on = c.profile_slug === onCard.profile_slug;
                return (
                  <button
                    key={c.profile_slug}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setCardSlug(c.profile_slug)}
                    className={`${chipClass(on)} min-h-10 rounded-full px-3 text-[13.5px] font-semibold whitespace-nowrap tabular-nums`}
                  >
                    {c.gpu_name} · {c.hours} h
                  </button>
                );
              })}
            </div>
          ) : null}
          <p className="mt-3 text-[14.5px] leading-6 text-ink">{packSummary(onCard)}</p>
          <div className="mt-3">
            <p className="flex flex-wrap items-baseline gap-x-2">
              {onCard.list_value && onCard.list_value > pack.price ? (
                <s className="text-[14px] tabular-nums text-ink-3">{formatMoney(onCard.list_value, cur)}</s>
              ) : null}
              <span className="text-[24px] leading-none font-semibold tabular-nums text-ink">{formatMoney(pack.price, cur)}</span>
            </p>
            <button
              type="button"
              className="mt-3 flex min-h-[46px] w-full items-center justify-center rounded-full bg-ink text-[15px] font-semibold text-white transition-[filter,transform] duration-150 hover:brightness-110 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
              onClick={() => onBuy(onCard)}
              data-cf-cta="my_activity_pack_buy"
            >
              Buy the pack
            </button>
          </div>
          <details className="group mt-2">
            <summary className="inline-flex min-h-9 cursor-pointer list-none items-center gap-1.5 text-[13px] font-medium text-ink-2 underline decoration-rule-strong underline-offset-4 hover:text-ink [&::-webkit-details-marker]:hidden">
              What&rsquo;s included
              <span aria-hidden="true" className="transition-transform group-open:rotate-90 motion-reduce:transition-none">›</span>
            </summary>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] leading-5 text-ink-2">
              {onCard.terms.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </details>
        </div>
      )}

      {done ? (
        <p className="mt-4 rounded-cf border border-blue/25 bg-blue-soft px-3 py-2 text-[13px] leading-5 break-words text-blue" role="status">
          {done}
        </p>
      ) : null}
      {error ? (
        <p className="mt-4 rounded-cf border border-destructive/30 bg-destructive/5 px-3 py-2 text-[13px] leading-5 break-words text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}

/**
 * The starter offer (owner, 21 Dec 2026): 100 minutes on the RTX 5070 for new
 * accounts, a limited-time offer. Shown only when the API returns it (an
 * account that may buy it, or that has one). Buying opens the top-up dialog in
 * its fixed-price checkout (purpose "starter_offer"); every number is the API's.
 */
export function StarterOfferCard({
  offer,
  onBuy,
}: {
  offer: StarterOffer | null | undefined;
  /** Opens the checkout for the starter (the top-up dialog in pack mode). */
  onBuy: (offer: StarterOffer) => void;
}) {
  const askedRef = useRef(false);

  // /pricing links here with ?starter=1: open the checkout once the offer loads.
  useEffect(() => {
    if (askedRef.current || !offer?.eligible || offer.mine) return;
    const q = new URLSearchParams(window.location.search);
    if (q.get("starter") !== "1") return;
    askedRef.current = true;
    document.getElementById("starter-offer")?.scrollIntoView({ block: "start" });
    onBuy(offer);
  }, [offer, onBuy]);

  if (!offer || typeof offer.price !== "number") return null;
  const cur: Currency = parseCurrency(offer.currency) ?? "INR";
  const mine = offer.mine ?? null;
  const bonus = offer.first_topup_bonus_percent > 0 ? `${offer.first_topup_bonus_percent}% extra` : "its bonus";

  return (
    <section id="starter-offer" className="cf-glass flex min-w-0 scroll-mt-20 flex-col p-4 sm:p-5" aria-labelledby="starter-offer-heading">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 id="starter-offer-heading" className="font-heading text-[20px] leading-7 font-medium text-ink">{WARM_UP_NAME}</h2>
        {!mine ? (
          <span className="inline-flex h-6 items-center rounded-full border border-rule bg-paper px-2.5 text-[12px] font-semibold text-ink-2">
            {starterLimitedLine(offer)}
          </span>
        ) : null}
      </div>

      {mine ? (
        <div className="mt-3 flex flex-col gap-3">
          {mine.activating ? (
            <p className="text-[14px] leading-6 text-ink-2" role="status">
              Payment received. The Warm-up is being set up; this page updates in a minute or two.
            </p>
          ) : mine.status === "active" ? (
            <div className="cf-glass-inset px-4 py-3">
              <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-ink">
                <b className="font-display text-[32px] leading-none font-bold tabular-nums">{mine.minutes_left} min</b>
                <span className="text-[14px] text-ink-2">
                  left on the {mine.gpu_name}
                  {mine.expires_at ? <span className="tabular-nums"> · until {localDateTime(mine.expires_at)}</span> : null}
                </span>
              </p>
              <p className="mt-1 text-[14px] leading-5 text-ink-2">
                Launch the {mine.gpu_name} in Coreframe Connect. Each session starts a fresh Windows. Your first top-up gets{" "}
                {bonus} and opens every GPU.
              </p>
              {mine.storage_gb ? (
                <p className="mt-1 text-[13px] leading-5 text-ink-2">
                  Files on your N: drive ({mine.storage_gb} GB) are deleted when the Warm-up ends, unless you top up before then.
                </p>
              ) : null}
            </div>
          ) : (
            <p className="text-[14px] leading-6 text-ink-2">
              The Warm-up has ended{mine.files_wiped ? " and its files have been deleted" : ""}. Your first top-up gets {bonus} and opens every GPU, billed by the minute.
            </p>
          )}
        </div>
      ) : (
        <div className="mt-3 flex flex-1 flex-col">
          <p className="text-[14.5px] leading-6 text-ink">{starterHeadline(offer, cur)}, to use within {offer.days} days.</p>
          <div className="mt-3">
            <p className="flex flex-wrap items-baseline gap-x-2">
              {offer.list_value && offer.list_value > offer.price ? (
                <s className="text-[14px] tabular-nums text-ink-3">{formatMoney(offer.list_value, cur)}</s>
              ) : null}
              <span className="text-[24px] leading-none font-semibold tabular-nums text-ink">{formatMoney(offer.price, cur)}</span>
            </p>
            <button
              type="button"
              className="mt-3 flex min-h-[46px] w-full items-center justify-center rounded-full bg-ink text-[15px] font-semibold text-white transition-[filter,transform] duration-150 hover:brightness-110 active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
              onClick={() => onBuy(offer)}
              data-cf-cta="my_activity_starter_buy"
            >
              Get {offer.minutes} minutes for {formatMoney(offer.price, cur)}
            </button>
          </div>
          <details className="group mt-2">
            <summary className="inline-flex min-h-9 cursor-pointer list-none items-center gap-1.5 text-[13px] font-medium text-ink-2 underline decoration-rule-strong underline-offset-4 hover:text-ink [&::-webkit-details-marker]:hidden">
              What&rsquo;s included
              <span aria-hidden="true" className="transition-transform group-open:rotate-90 motion-reduce:transition-none">›</span>
            </summary>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] leading-5 text-ink-2">
              {offer.terms.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </details>
        </div>
      )}
    </section>
  );
}
