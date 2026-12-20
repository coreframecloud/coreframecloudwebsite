"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  CONSENT_EVENT,
  CONSENT_OPEN_EVENT,
  readConsent,
  setConsent,
  type ConsentChoice,
  type ConsentState,
} from "@/lib/consent";

/**
 * The cookie choice (owner decisions 10 Nov and 26 Nov 2026), on every page.
 *
 * 20 Dec 2026 (owner): back to a bottom strip, dark, with Accept / Reject /
 * Settings, modelled on a large data-centre site the owner liked. Not a modal.
 *
 * 26 Nov 2026: the quiet bottom bar became a centred prompt. The bar was easy
 * to ignore, and no choice counts as "no", so only about 1 page view in 5 came
 * from a visitor who had chosen at all. The prompt asks once, in plain words,
 * with ONE reason, and two buttons of EQUAL weight, side by side: "Only essential"
 * and "Accept" (DPDP Act / GDPR: refusing is exactly as easy as accepting, nothing
 * is pre-selected, and the website works the same either way). It is never a
 * cookie wall: "Only essential" is right there and opens the page just the same.
 *
 * Visitors in India are not asked (owner decision 26 Nov 2026, "notice" in
 * lib/consent.ts): the tags run by default and "Cookie settings" opens this
 * prompt so they can choose "Only essential".
 *
 * Shown until the visitor chooses (the cf_consent cookie, 6 months,
 * lib/consent.ts) and again whenever the footer's "Cookie settings" asks for it.
 * Nothing non-essential runs before Accept: the tags in app/layout.tsx, the
 * cf_vid id (lib/web-events.ts) and stored attribution (lib/attribution.ts)
 * all wait for it.
 *
 * While it is open the page behind is dimmed and not clickable, focus moves to
 * the prompt and Tab stays inside it. Escape does nothing on purpose: closing
 * without a choice is not a choice.
 *
 * Deliberately not .cf-btn-primary: the funnel beacon counts those as CTA
 * clicks, and the two choices must look the same.
 */
function subscribe(cb: () => void): () => void {
  window.addEventListener(CONSENT_EVENT, cb);
  return () => window.removeEventListener(CONSENT_EVENT, cb);
}
// "ssr" on the server and during hydration: render nothing until the browser
// has read the cookie, so server and client markup agree.
const serverSnapshot = (): ConsentState | null | "ssr" => "ssr";

export function ConsentBanner() {
  const current = useSyncExternalStore<ConsentState | null | "ssr">(subscribe, readConsent, serverSnapshot);
  const [reopenedOpen, setReopenedOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const open = current !== "ssr" && (current === null || reopenedOpen);

  useEffect(() => {
    const reopen = () => setReopenedOpen(true);
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, reopen);
  }, []);

  // 20 Dec 2026: a bottom strip, not a modal: the page stays usable and scrollable behind it.

  const choose = useCallback((c: ConsentChoice) => {
    setConsent(c);
    setReopenedOpen(false);
  }, []);

  if (!open) return null;

  return (
    <div
      ref={ref}
      role="region"
      aria-labelledby="cf-consent-title"
      className="cf-consent fixed inset-x-0 bottom-0 z-[1000] bg-[#1f1f1f] pb-[max(1rem,env(safe-area-inset-bottom))] text-white shadow-[0_-12px_32px_rgba(0,0,0,0.25)]"
    >
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-4 px-4 pt-4 sm:px-6 md:flex-row md:items-center md:gap-8 md:pt-4">
        <p id="cf-consent-text" className="min-w-0 flex-1 text-[14px] leading-[21px] text-white/90">
          <span id="cf-consent-title" className="font-semibold text-white">Cookies on Coreframe. </span>
          {/* Owner-approved wording, 24 Nov 2026. */}
          Accept analytics and ad cookies? They tell us which pages and ads help people find us, so we can keep prices
          low and show fewer irrelevant ads. Sign-in and payments work the same either way.
          {current ? (
            <span className="text-white/60">
              {" "}Now: {current === "granted" ? "accepted" : current === "notice" ? "on by default" : "only essential"}.
            </span>
          ) : null}
        </p>
        <div className="flex shrink-0 flex-wrap gap-2.5">
          {/* Accept and Reject look exactly the same (DPDP Act / GDPR: refusing is as easy as accepting). */}
          <button type="button" onClick={() => choose("granted")} className="inline-flex min-h-11 items-center justify-center rounded-full border px-6 py-2.5 text-[15px] leading-none font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-white border-[#2e7d4f] bg-[#14532d] hover:bg-[#166534]">
            Accept
          </button>
          <button type="button" onClick={() => choose("denied")} className="inline-flex min-h-11 items-center justify-center rounded-full border px-6 py-2.5 text-[15px] leading-none font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-white border-[#2e7d4f] bg-[#14532d] hover:bg-[#166534]">
            Reject
          </button>
          <a href="/privacy-policy#cookies" className="inline-flex min-h-11 items-center justify-center rounded-full border px-6 py-2.5 text-[15px] leading-none font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-white border-white/60 bg-transparent hover:bg-white/10">
            Settings
          </a>
        </div>
      </div>
    </div>
  );
}

/** The footer's "Cookie settings" link: reopens the bar. */
export function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        try {
          window.dispatchEvent(new CustomEvent(CONSENT_OPEN_EVENT));
        } catch {
          /* nothing to do */
        }
      }}
    >
      Cookie settings
    </button>
  );
}
