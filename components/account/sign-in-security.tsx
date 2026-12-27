"use client";

import { useState } from "react";

import { forgetLocalSession, signOutEverywhere } from "@/lib/session-cookie";

/**
 * "Sign out of all devices" (security review 17 Oct 2026, #4).
 *
 * The API has had POST /auth/sign-out-everywhere since September; no page
 * called it, so a customer who left a session open on a shared computer, or
 * lost a laptop, had no way to end it. This is that button. It ends every
 * session: this browser, other browsers, Studio and Coreframe Cloud Connect.
 * Asks once before doing it, because a running GPU session in Connect is
 * signed out too.
 */
export default function SignInSecurity() {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function endEverywhere() {
    setBusy(true);
    setError(null);
    const ok = await signOutEverywhere();
    if (!ok) {
      setBusy(false);
      setError("That didn't go through. Sign in again and retry, or contact support@coreframecloud.com.");
      return;
    }
    forgetLocalSession();
    window.location.href = "/login?signed_out=everywhere";
  }

  return (
    <section className="cf-glass flex h-full flex-col px-5 py-4" aria-labelledby="sign-in-security">
      <h2 id="sign-in-security" className="text-[14px] font-semibold text-ink self-start">
        Sign-in and security
      </h2>
      <p className="mt-2 text-[13px] leading-5 text-ink-2">
        <span className="font-medium text-ink">Lost a device?</span> End every session at once: this browser, other
        browsers and Coreframe Cloud Connect.
      </p>
      {!confirming ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="cf-btn-secondary mt-3 min-h-10 self-start px-4 text-[13px]"
        >
          Sign out of all devices
        </button>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <p className="text-sm text-ink-2">
            A running GPU session in Connect will be signed out too. Continue?
          </p>
          <button
            type="button"
            disabled={busy} aria-busy={busy}
            onClick={() => void endEverywhere()}
            className="cf-btn-primary min-h-10 px-5 text-[13px] disabled:opacity-60"
          >
            {busy ? "Signing out…" : "Yes, sign out everywhere"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setConfirming(false)}
            className="inline-flex min-h-10 items-center text-[13px] text-ink-3 hover:text-ink-2"
          >
            Cancel
          </button>
        </div>
      )}
      {error ? (
        <p role="alert" className="mt-3 text-sm leading-6 text-destructive">
          {error}
        </p>
      ) : null}
    </section>
  );
}
