"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { useWarmUpState } from "@/components/home/warm-up-cta";
import { usePageCurrency } from "@/components/layout/page-currency";
import { publicPath } from "@/lib/page-policy";
import { setupLine, warmUpOneLine, WARM_UP_NAME, WARM_UP_PAGE_PATH, type StarterOffer } from "@/lib/starter-offer";

/**
 * The thin offer bar above the header (owner, 27 Dec 2026: the Warm-up was "a
 * very small banner" on the home page only). Shown only to its audience: not
 * signed in, or signed in and still eligible (never paid). Nothing is drawn
 * until the browser knows which (useWarmUpState), so a paying customer never
 * sees it flash. Dismissed once = gone on this browser (localStorage).
 */
const DISMISS_KEY = "cf-warmup-bar-dismissed";

let hiddenThisView = false;
const listeners = new Set<() => void>();
function subscribeDismiss(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}
function readDismissed(): boolean {
  if (hiddenThisView) return true;
  try {
    return window.localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

/** Pages where the bar is noise or in the way: the offer itself, sign-up and payment, the account pages. */
const HIDDEN_PREFIXES = [
  "/warm-up",
  "/signup",
  "/login",
  "/verify",
  "/auth",
  "/checkout",
  "/pay",
  "/my-activity",
  "/org-admin",
  "/download",
  "/end-sessions",
  "/go",
];

export function WarmUpBar({ offers }: { offers: { INR: StarterOffer | null; USD: StarterOffer | null } }) {
  const currency = usePageCurrency();
  const pathname = publicPath(usePathname());
  const offer = offers[currency];
  const onSale = Boolean(offer && offer.on_sale !== false);
  const hiddenHere = HIDDEN_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"));
  const state = useWarmUpState(onSale && !hiddenHere);
  const dismissed = useSyncExternalStore<boolean | null>(subscribeDismiss, readDismissed, () => null);

  if (!offer || !onSale || hiddenHere || dismissed !== false) return null;
  if (state !== "signup" && state !== "buy") return null;

  const close = () => {
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* nothing to remember it in: hidden for this page view only */
    }
    hiddenThisView = true;
    listeners.forEach((l) => l());
  };

  return (
    <div className="cf-warmup-bar relative z-[51] bg-ink text-white" role="region" aria-label={`${WARM_UP_NAME} offer`}>
      <div className="mx-auto flex min-h-10 max-w-7xl items-center gap-2 py-1.5 pr-1 pl-4 sm:pl-6 lg:pl-8">
        <TrackedLink
          href={WARM_UP_PAGE_PATH}
          event="offering_cta_click"
          params={{ offering: "starter_offer", label: "offer_bar", location: "site_bar" }}
          className="min-w-0 flex-1 text-center text-[13px] leading-5 sm:text-[13.5px]"
        >
          {/* Phones get the short line (two lines at most); the setup sentence joins from xl up (it grew on 28 Dec 2026). */}
          <span className="hidden md:inline">New here? </span>
          {warmUpOneLine({ ...offer, disk_included: false }, currency)}
          {setupLine(offer) ? <span className="hidden xl:inline"> {setupLine(offer)}</span> : null}{" "}
          <span className="font-medium whitespace-nowrap underline decoration-white/40 underline-offset-4">See what&apos;s included</span>
        </TrackedLink>
        <button
          type="button"
          onClick={close}
          aria-label="Hide this offer"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          <X size={16} strokeWidth={2.4} />
        </button>
      </div>
    </div>
  );
}
