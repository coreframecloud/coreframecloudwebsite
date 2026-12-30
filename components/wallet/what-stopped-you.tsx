"use client";

import { useEffect, useState } from "react";
import { API_BASE } from "@/lib/api-base";
import { formatMoney, type Currency } from "@/lib/money";
import { apiFetch } from "@/lib/session";
import { WARM_UP_BUY_PATH, WARM_UP_NAME, type StarterOffer } from "@/lib/starter-offer";

/**
 * "What stopped you?" (owner, 30 Dec 2026). Shown in the top-up dialog when the
 * customer closes the payment window without paying. One tap, nothing to type,
 * no email: the answer is saved (API /feedback/checkout), goes to Meta as the
 * custom CheckoutAbandoned with the reason, and picks the next step:
 *
 *   too expensive / not sure / other -> The Warm-up, if the account can still buy it
 *   payment problem                  -> try again (UPI, card, net banking) + support
 *   just looking                     -> close, nothing pushed
 */

type Reason = "too_expensive" | "not_sure" | "payment_problem" | "just_looking" | "other";

const REASONS: { key: Reason; label: string }[] = [
  { key: "too_expensive", label: "Too expensive" },
  { key: "not_sure", label: "Not sure it works for my software" },
  { key: "payment_problem", label: "Payment didn't go through" },
  { key: "just_looking", label: "Just looking" },
];

export function WhatStoppedYou({
  topupId,
  onRetry,
  onClose,
}: {
  topupId: number | null;
  onRetry: () => void;
  onClose: () => void;
}) {
  const [picked, setPicked] = useState<Reason | null>(null);
  const [warmUp, setWarmUp] = useState<StarterOffer | null>(null);

  // Is The Warm-up still open to this account (once, before the first top-up)?
  useEffect(() => {
    let live = true;
    apiFetch(`${API_BASE}/customer/starter-offer`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { starter_offer?: StarterOffer | null } | null) => {
        const o = j?.starter_offer;
        if (live && o && o.eligible === true && !o.mine) setWarmUp(o);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const pick = (reason: Reason) => {
    setPicked(reason);
    // Fire and forget: the answer must never hold the customer up.
    apiFetch(`${API_BASE}/feedback/checkout`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ topup_id: topupId, reason, page: typeof window !== "undefined" ? window.location.pathname : null }),
    }).catch(() => {});
    if (reason === "just_looking") onClose();
  };

  if (!picked) {
    return (
      <section aria-labelledby="cf-stopped-head">
        <p id="cf-stopped-head" className="text-[15px] leading-[22px] text-ink-2">
          You weren&apos;t charged. What stopped you? One tap helps us fix the right thing.
        </p>
        <div role="group" aria-labelledby="cf-stopped-head" className="mt-5 grid gap-2">
          {REASONS.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => pick(r.key)}
              className="cf-flow-tile group !min-h-12 !flex-row items-center justify-between !px-4 text-[15px] leading-5 font-medium text-ink"
            >
              {r.label}
              <svg aria-hidden width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="text-ink-3 transition-transform duration-150 group-hover:translate-x-0.5">
                <path d="M6 3l5 5-5 5" />
              </svg>
            </button>
          ))}
        </div>
        <button type="button" onClick={onRetry} className="cf-flow-link mt-3">Back to payment</button>
      </section>
    );
  }

  if (picked === "payment_problem") {
    return (
      <section>
        <p className="text-[17px] leading-6 font-medium text-ink">Let&apos;s try that again</p>
        <p className="mt-2 text-[15px] leading-[22px] text-ink-2">
          Another method often works: UPI, a different card or netbanking. Still stuck? Email{" "}
          <a href="mailto:support@coreframecloud.com" className="font-medium text-ink underline underline-offset-2">support@coreframecloud.com</a>.
          We reply within 3 hours, 8am to 8pm IST.
        </p>
        <button type="button" onClick={onRetry} className="cf-flow-btn mt-6">Try again</button>
      </section>
    );
  }

  if (warmUp) {
    const price = formatMoney(warmUp.price, (warmUp.currency as Currency) || "INR");
    return (
      <section>
        <p className="text-[17px] leading-6 font-medium text-ink">Start small with {WARM_UP_NAME}</p>
        <p className="mt-2 text-[15px] leading-[22px] text-ink-2">
          {warmUp.minutes} minutes on the {warmUp.gpu_name} for {price}. Try your own file first. No subscription, nothing to cancel.
        </p>
        <a href={WARM_UP_BUY_PATH} className="cf-flow-btn mt-6">Try {WARM_UP_NAME} for {price}</a>
        <button type="button" onClick={onClose} className="cf-flow-link mt-1">Not now</button>
      </section>
    );
  }

  return (
    <section>
      <p className="text-[17px] leading-6 font-medium text-ink">Thanks, that helps</p>
      <p className="mt-2 text-[15px] leading-[22px] text-ink-2">
        You can start with the smallest top-up. Billing is by the minute, so you only pay for the time you use.
      </p>
      <button type="button" onClick={onRetry} className="cf-flow-btn mt-6">Choose an amount</button>
    </section>
  );
}
