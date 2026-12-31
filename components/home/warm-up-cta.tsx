"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, Check } from "lucide-react";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { API_BASE } from "@/lib/api-base";
import { formatMoney, type Currency } from "@/lib/money";
import { apiFetch } from "@/lib/session";
import { useSignedIn } from "@/lib/use-signed-in";
import {
  warmUpCta,
  warmUpOneLine,
  warmUpSubline,
  starterLimitedLine,
  WARM_UP_BUY_PATH,
  WARM_UP_NAME,
  WARM_UP_PAGE_PATH,
  WARM_UP_SIGNUP_HREF,
  type StarterOffer,
} from "@/lib/starter-offer";

/**
 * The home page's main action while The Warm-up is on sale (owner, 21 Dec 2026):
 * a visitor who is not signed in, or is signed in and has never paid, is led to
 * The Warm-up first (sign up, then its checkout in My Activity). Paid customers
 * keep the current action. "On sale" = the rate card lists the offer; without
 * it every component here falls back to what the page showed before.
 *
 * Signed in: the API decides (GET /customer/starter-offer, eligible and not
 * already bought). Not known yet (server render, first client pass): the
 * current action, so a paid customer never sees the Warm-up flash past.
 */
export type WarmUpState = "unknown" | "signup" | "buy" | "not_eligible";

/** Where this visitor stands with the Warm-up: "unknown" until the browser (and, signed in, the API) has answered. */
export function useWarmUpState(onSale: boolean): WarmUpState {
  const signedIn = useSignedIn();
  const [eligible, setEligible] = useState<boolean | null>(null);
  useEffect(() => {
    if (!onSale || signedIn !== true) return;
    let live = true;
    apiFetch(`${API_BASE}/customer/starter-offer`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { starter_offer?: StarterOffer | null } | null) => {
        const o = j?.starter_offer;
        if (live) setEligible(Boolean(o && o.eligible === true && !o.mine));
      })
      .catch(() => {
        if (live) setEligible(false);
      });
    return () => {
      live = false;
    };
  }, [onSale, signedIn]);
  if (!onSale) return "not_eligible";
  if (signedIn === null) return "unknown";
  if (!signedIn) return "signup";
  if (eligible === null) return "unknown";
  return eligible ? "buy" : "not_eligible";
}

export function useWarmUpHref(onSale: boolean): string | null {
  const state = useWarmUpState(onSale);
  if (state === "signup") return WARM_UP_SIGNUP_HREF;
  return state === "buy" ? WARM_UP_BUY_PATH : null;
}

/** The hero's button: only for the Warm-up's audience (the hero has no button otherwise). */
export function WarmUpHeroButton({ offer, currency }: { offer: StarterOffer | null; currency: Currency }) {
  const href = useWarmUpHref(offer != null);
  if (!offer || !href) return null;
  return (
    <div className="mt-6 flex flex-col items-center gap-2">
      <TrackedLink
        href={href}
        event="offering_cta_click"
        params={{ offering: "starter_offer", label: "warm_up", location: "home_hero" }}
        // The page's one magnetic action (app/motion.css, fine pointers only).
        data-cf-magnet=""
        className="cf-press inline-flex min-h-12 items-center gap-2.5 rounded-full bg-[#fcd34d] pr-2 pl-5 text-[15px] font-semibold text-ink transition hover:brightness-95"
      >
        {warmUpCta(offer, currency)}
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-ink text-[#fcd34d]">
          <ArrowRight size={18} strokeWidth={2.4} />
        </span>
      </TrackedLink>
      <p className="text-[14px] leading-5 text-ink-2 text-balance">{warmUpSubline(offer)}</p>
      <p className="text-[13px] text-ink-2">
        {starterLimitedLine(offer)} ·{" "}
        <TrackedLink
          href={WARM_UP_PAGE_PATH}
          event="offering_cta_click"
          params={{ offering: "starter_offer", label: "see_included", location: "home_hero" }}
          className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
        >
          See what&apos;s included
        </TrackedLink>
      </p>
    </div>
  );
}

/**
 * The last step's offer: The Warm-up for its audience, with The Side Project as a
 * quiet link under it; everyone else sees `fallback` (the pack card) as before.
 */
export function WarmUpOrPack({
  offer,
  currency,
  taxLine,
  packHref,
  packLine,
  fallback,
}: {
  offer: StarterOffer | null;
  currency: Currency;
  /** "One payment, GST included." */
  taxLine: string;
  packHref: string;
  /** "Or The Side Project: ..." (null = no pack on sale). */
  packLine: string | null;
  fallback: ReactNode;
}) {
  const href = useWarmUpHref(offer != null);
  if (!offer || !href) return <>{fallback}</>;
  return (
    <div className="cf-art-rise relative overflow-hidden rounded-[28px] bg-deep p-5 text-white shadow-[0_30px_60px_-30px_rgba(15,23,42,0.7)] md:p-9">
      <div aria-hidden className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-gradient-to-br from-[#38bdf8] via-[#4f46e5] to-[#d946ef] opacity-40 blur-3xl" />
      <div className="relative grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-7">
        <div className="min-w-0">
          <p className="inline-flex rounded-full bg-[#fcd34d] px-3 py-1 text-[12.5px] font-semibold text-ink">{starterLimitedLine(offer)}</p>
          <h2 id="home-pack" className="mt-3 cf-head text-[clamp(25px,4vw,44px)] leading-[1.12] md:mt-4">
            <span className="cf-hl-marker">{WARM_UP_NAME}</span>
          </h2>
          <p className="mt-2 max-w-[36rem] text-[14.5px] leading-[1.5] text-white/85 md:mt-3 md:text-[17px] md:leading-[1.6]">
            {warmUpOneLine(offer, currency)}
          </p>
          <ul className="mt-3 space-y-1.5 text-[14px] leading-[1.45] text-white/90 md:mt-5 md:space-y-2.5 md:text-[15px] md:leading-[1.5]">
            <li className="flex gap-3"><Check size={18} strokeWidth={2.6} className="mt-0.5 shrink-0 text-[#86efac]" />Use the minutes within {offer.days} days. Your software is ready.</li>
            {offer.disk_included && offer.disk_gb ? (
              <li className="flex gap-3"><Check size={18} strokeWidth={2.6} className="mt-0.5 shrink-0 text-[#86efac]" />Your own {offer.disk_gb} GB disk: what you install and save stays between sessions. Upgrade within {offer.days} days to keep it.</li>
            ) : null}
            <li className="flex gap-3"><Check size={18} strokeWidth={2.6} className="mt-0.5 shrink-0 text-[#86efac]" />One payment, for new accounts. Nothing renews.</li>
            {offer.storage_gb ? (
              <li className="hidden gap-3 md:flex"><Check size={18} strokeWidth={2.6} className="mt-0.5 shrink-0 text-[#86efac]" />{offer.storage_gb} GB for your files{offer.files_keep_days ? `, kept ${offer.files_keep_days} days after it ends` : " while it lasts"}.</li>
            ) : null}
          </ul>
          {packLine ? (
            <p className="mt-3 text-[13.5px] text-white/75 md:mt-4">
              <TrackedLink
                href={packHref}
                event="offering_cta_click"
                params={{ offering: "project_pack", label: "side_project_link", location: "home_pack" }}
                className="underline decoration-white/40 underline-offset-4 transition hover:decoration-white"
              >
                {packLine}
              </TrackedLink>
            </p>
          ) : null}
        </div>
        <div className="flex flex-col items-start gap-3 md:items-end">
          <p className="flex items-baseline gap-2">
            <span className="font-heading text-4xl font-bold tracking-[-0.02em] tabular-nums md:text-5xl">{formatMoney(offer.price, currency)}</span>
            {offer.list_value && offer.list_value > offer.price ? (
              <s className="text-[16px] tabular-nums text-white/55">{formatMoney(offer.list_value, currency)}</s>
            ) : null}
          </p>
          <p className="text-[13px] text-white/70">{taxLine}</p>
          <TrackedLink
            href={href}
            event="offering_cta_click"
            params={{ offering: "starter_offer", label: "try_warm_up", location: "home_pack" }}
            className="cf-press mt-1 hidden min-h-14 items-center gap-3 rounded-full bg-[#fcd34d] pr-2 pl-6 text-[16px] font-semibold text-ink transition hover:brightness-95 md:inline-flex"
          >
            Start {WARM_UP_NAME}
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-ink text-[#fcd34d]"><ArrowRight size={20} strokeWidth={2.4} /></span>
          </TrackedLink>
        </div>
      </div>
    </div>
  );
}
