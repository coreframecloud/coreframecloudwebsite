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
 * Each answer gets a two-line reply and one next step (owner, 30 Dec 2026):
 *   too expensive   -> per-minute billing, no hardware; The Warm-up if still open, else a smaller amount
 *   not sure        -> full Windows PC, admin, what is preinstalled; the 75-second how-to video
 *   payment problem -> try again (UPI, card, net banking) + support
 *   just looking    -> the how-to video, nothing pushed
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
  };

  if (!picked) {
    return (
      <section aria-labelledby="cf-stopped-head" className="max-sm:flex max-sm:flex-1 max-sm:flex-col">
        <p id="cf-stopped-head" className="text-[15px] leading-[22px] text-ink-2">
          You weren&apos;t charged. What stopped you? One tap helps us fix the right thing.
        </p>
        <div role="group" aria-labelledby="cf-stopped-head" className="mt-5 grid gap-2 max-sm:mb-auto">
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
        <button type="button" onClick={onRetry} className="cf-flow-link mt-3 self-start">Back to payment</button>
      </section>
    );
  }

  const warmUpPrice = warmUp ? formatMoney(warmUp.price, (warmUp.currency as Currency) || "INR") : "";

  // Every answer: thanks, a lead line, two or three short pointers, one step (owner, 30 Dec 2026).
  const Reply = ({ lead, points, children }: { lead: string; points: React.ReactNode[]; children: React.ReactNode }) => (
    <section className="max-sm:flex max-sm:flex-1 max-sm:flex-col">
      <p className="text-[17px] leading-6 font-medium text-ink">Thanks for letting us know</p>
      <p className="mt-2 text-[15px] leading-[22px] text-ink-2">{lead}</p>
      <ul className="mt-3 grid gap-2 text-[15px] leading-[22px] text-ink max-sm:mb-auto">
        {points.map((pt, i) => (
          <li key={i} className="flex gap-2">
            <span aria-hidden className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-ink-3" />
            <span>{pt}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6">{children}</div>
    </section>
  );

  if (picked === "payment_problem") {
    return (
      <Reply
        lead="No money was taken. A few things that usually fix it:"
        points={[
          "Try UPI, a different card or net banking.",
          "Check your bank app for an approval request.",
          <>Still stuck? Email <a href="mailto:support@coreframecloud.com" className="font-medium underline underline-offset-2">support@coreframecloud.com</a>. We reply within 3 hours, 8am to 8pm IST.</>,
        ]}
      >
        <button type="button" onClick={onRetry} className="cf-flow-btn">Try again</button>
      </Reply>
    );
  }

  if (picked === "not_sure") {
    return (
      <Reply
        lead="It works like your own PC, only far more powerful:"
        points={[
          "A full Windows PC, and you are the administrator.",
          "Blender, D5 Render, Twinmotion and Unreal Engine are ready to use.",
          "Install any other software with your own licence.",
        ]}
      >
        {warmUp ? (
          <a href={WARM_UP_BUY_PATH} className="cf-flow-btn">Test your file with {WARM_UP_NAME} for {warmUpPrice}</a>
        ) : (
          <button type="button" onClick={onRetry} className="cf-flow-btn">Back to payment</button>
        )}
        <a href="/how-to-use" className="cf-flow-link mt-1">Watch how it works (75 seconds)</a>
      </Reply>
    );
  }

  if (picked === "just_looking") {
    return (
      <Reply
        lead="No rush. Your account is ready whenever you are:"
        points={[
          "You pay only while a workstation runs, by the minute.",
          "Your files stay on your drive between sessions.",
          "A first session takes about 2 minutes to start.",
        ]}
      >
        <a href="/how-to-use" className="cf-flow-btn">Watch how it works (75 seconds)</a>
        <button type="button" onClick={onClose} className="cf-flow-link mt-1">Close</button>
      </Reply>
    );
  }

  // too_expensive (and anything else)
  return (
    <Reply
      lead="Here is how the cost works:"
      points={[
        "Billed by the minute, only while your workstation runs.",
        "No hardware to buy and no subscription.",
        warmUp
          ? `Start small: ${warmUp.minutes} minutes on the ${warmUp.gpu_name} for ${warmUpPrice}.`
          : "Start small with the lowest top-up and stop any time.",
      ]}
    >
      {warmUp ? (
        <a href={WARM_UP_BUY_PATH} className="cf-flow-btn">Try {WARM_UP_NAME} for {warmUpPrice}</a>
      ) : (
        <button type="button" onClick={onRetry} className="cf-flow-btn">Choose an amount</button>
      )}
      <button type="button" onClick={onClose} className="cf-flow-link mt-1">Not now</button>
    </Reply>
  );
}
