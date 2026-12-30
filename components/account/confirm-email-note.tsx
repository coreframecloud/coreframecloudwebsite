"use client";

import { useState } from "react";
import { API_BASE } from "@/lib/api-base";
import { apiFetch } from "@/lib/session";
import { MailButtons } from "@/components/flow/mail-buttons";

/**
 * Pay first, confirm the email later (owner, 30 Dec 2026). A quiet line on My
 * Activity, never a banner over the sign-up flow: the account works without
 * it, but receipts and account notices need a confirmed inbox.
 */
export function ConfirmEmailNote({ email }: { email?: string | null }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function resend() {
    setState("sending");
    try {
      const r = await apiFetch(`${API_BASE}/auth/email-confirmation/resend`, { method: "POST" });
      setState(r.ok ? "sent" : "error");
    } catch {
      setState("error");
    }
  }

  return (
    <section aria-label="Confirm your email" className="cf-flow rounded-[16px] border border-[var(--flow-line)] bg-paper px-4 py-3.5 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="min-w-0 text-[14px] leading-5 text-ink-2">
          <span className="font-medium text-ink">Confirm your email.</span>{" "}
          We sent a link to <span className="text-ink [overflow-wrap:anywhere]">{email || "your inbox"}</span> so receipts reach you.{" "}
          {state === "sent" ? (
            <span role="status">Sent again.</span>
          ) : state === "error" ? (
            <span role="status">Couldn&apos;t send it. Try again in a minute.</span>
          ) : (
            <button type="button" onClick={resend} disabled={state === "sending"} className="font-medium text-ink underline decoration-[var(--flow-line-strong)] underline-offset-4 hover:decoration-current">
              {state === "sending" ? "Sending" : "Send it again"}
            </button>
          )}
        </p>
        <MailButtons className="w-full sm:w-auto" />
      </div>
    </section>
  );
}
