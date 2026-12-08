"use client";

/**
 * The support ticket form (owner, 8 Dec 2026: escalation goes through a
 * ticket form; the 6366 WhatsApp line is being retired). Signed-in
 * customers file a ticket straight into the support inbox
 * (POST /support/tickets, the same endpoint Connect's "Report a problem"
 * uses, so a repeat report merges into the open ticket and the team is
 * emailed). Signed out, it asks them to sign in first, or to email.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { API_BASE } from "@/lib/api-base";
import { apiFetch, isSignedIn } from "@/lib/session";
import { trackEvent } from "@/lib/analytics";
import { FORM, FormField, FormFields } from "@/components/ui/form-field";

const TOPICS: { key: string; label: string; severity: "low" | "medium" | "high" }[] = [
  { key: "start", label: "My workstation won't start", severity: "high" },
  { key: "stream", label: "The stream drops, lags or shows no picture", severity: "high" },
  { key: "files", label: "Files, uploads or My disk", severity: "medium" },
  { key: "software", label: "Software on the workstation", severity: "medium" },
  { key: "wallet", label: "Wallet, payment or invoice", severity: "medium" },
  { key: "other", label: "Something else", severity: "low" },
];

const field =
  "w-full rounded-[12px] border border-rule-strong bg-paper px-3.5 text-[15px] text-ink outline-none transition focus:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue";

export function TicketForm({ supportEmail }: { supportEmail: string }) {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<number | null>(null);

  useEffect(() => setSignedIn(isSignedIn()), []);

  if (signedIn === null) return <div className="min-h-[320px]" aria-hidden />;

  if (!signedIn) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-[15px] leading-7 text-ink-2">
          Sign in so the ticket lands on your account and we can see your sessions and wallet. No account yet, or can&apos;t sign in? Email{" "}
          <a href={`mailto:${supportEmail}`} className="font-medium text-ink underline decoration-rule-strong underline-offset-4">
            {supportEmail}
          </a>
          .
        </p>
        <Link href="/login?next=%2Fsupport%23ticket" className="cf-btn-primary self-start px-6" data-cf-cta="support_ticket_signin">
          Sign in to open a ticket
        </Link>
      </div>
    );
  }

  if (done !== null) {
    return (
      <div className="flex flex-col gap-2" role="status">
        <p className="text-[18px] font-semibold text-ink">Ticket #{done} is open.</p>
        <p className="text-[15px] leading-7 text-ink-2">
          The team has it now and will reply to you. Something more to add? Send another ticket and it joins this one.
        </p>
        <button type="button" onClick={() => { setDone(null); setMessage(""); setTopic(""); }} className="mt-2 self-start text-[14.5px] font-medium text-ink underline decoration-rule-strong underline-offset-4">
          Add more
        </button>
      </div>
    );
  }

  const chosen = TOPICS.find((t) => t.key === topic);
  const ready = !!chosen && message.trim().length >= 10;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!chosen || !ready || busy) return;
    setBusy(true);
    setError(null);
    try {
      const r = await apiFetch(`${API_BASE}/support/tickets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          severity: chosen.severity,
          subject: chosen.label,
          description: message.trim().slice(0, 2000),
          diagnostics_metadata: { source: "website_ticket_form", topic: chosen.key },
        }),
      });
      if (r.status === 401) {
        setSignedIn(false);
        return;
      }
      if (!r.ok) throw new Error(String(r.status));
      const t = (await r.json()) as { id: number };
      trackEvent("support_ticket_created", { topic: chosen.key });
      setDone(t.id);
    } catch {
      setError(`That didn't go through. Try again, or email ${supportEmail}.`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className={FORM.stack} noValidate>
      <FormFields>
        <FormField label="What's it about?" htmlFor="ticket-topic">
          <select id="ticket-topic" value={topic} onChange={(e) => setTopic(e.target.value)} className={`${field} min-h-12`} required>
            <option value="" disabled>
              Choose one
            </option>
            {TOPICS.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="What happened?" htmlFor="ticket-message" hint="When it happened, which GPU, and any error text. Never send a password.">
          <textarea
            id="ticket-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={2000}
            rows={6}
            className={`${field} py-3 leading-6`}
            required
          />
        </FormField>
      </FormFields>
      {error ? (
        <p className="text-[14px] text-[oklch(52%_0.2_27)]" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={!ready || busy} className="cf-btn-primary self-start px-6 disabled:opacity-50" data-cf-cta="support_ticket_submit">
        {busy ? "Sending..." : "Send ticket"}
      </button>
    </form>
  );
}
