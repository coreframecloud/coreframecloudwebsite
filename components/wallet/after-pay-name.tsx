"use client";

import { useEffect, useState } from "react";
import { API_BASE } from "@/lib/api-base";
import { apiFetch } from "@/lib/session";
import { apiErrorText } from "@/lib/api-error";
import { fetchIndianGstStates, type GstState } from "@/lib/validation";

const API = API_BASE;

/**
 * Right after a first payment, before "hop onto your PC" (owner, 30 Dec 2026):
 * a friendly "What should we call you?". Required, no skip (the name is
 * captured here); never asked before paying. For India the GST state is
 * optional (Karnataka is the default). Saves through POST /me/name and
 * POST /verification/location.
 */
export function AfterPayName({ india, onDone }: { india: boolean; onDone: (name?: string) => void }) {
  const [name, setName] = useState("");
  const [stateOpen, setStateOpen] = useState(false);
  const [state, setState] = useState("");
  const [states, setStates] = useState<GstState[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (stateOpen && india && states.length === 0) void fetchIndianGstStates(API).then(setStates);
  }, [stateOpen, india, states.length]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const n = name.trim().replace(/\s+/g, " ");
    // Required (owner, 30 Dec 2026): no skip, the name is captured here.
    if (n.length < 2 || !/[^\W\d_]/.test(n)) return setError("Enter your name.");
    setBusy(true);
    try {
      const r = await apiFetch(`${API}/me/name`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: n }),
      });
      // 409 = the name is fixed by a verified ID: nothing to capture, move on.
      if (!r.ok && r.status !== 409) throw new Error(apiErrorText(r.status, await r.json().catch(() => null)));
      if (state) {
        const r = await apiFetch(`${API}/verification/location`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ country_code: "IN", state_code: state }),
        });
        if (!r.ok) throw new Error(apiErrorText(r.status, await r.json().catch(() => null)));
      }
      onDone(n);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Couldn't save that. Try again.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} noValidate className="mt-8 max-sm:flex max-sm:flex-1 max-sm:flex-col">
      <label htmlFor="cf-after-name" className="mb-3 block text-[17px] leading-6 font-medium text-ink">What should we call you?</label>
      <input
        id="cf-after-name"
        value={name}
        onChange={(e) => { setName(e.target.value); setError(""); }}
        className="cf-flow-input"
        placeholder="Your name"
        autoComplete="name"
        autoFocus
        maxLength={120}
        required
      />
      {india ? (
        stateOpen ? (
          <div className="mt-4">
            <label htmlFor="cf-after-state" className="cf-flow-label">State</label>
            <select id="cf-after-state" value={state} onChange={(e) => setState(e.target.value)} className="cf-flow-input">
              <option value="" className="bg-paper text-ink">Karnataka (default)</option>
              {states.map((s) => (
                <option key={s.code} value={s.code} className="bg-paper text-ink">{s.name}</option>
              ))}
            </select>
          </div>
        ) : (
          <button type="button" onClick={() => setStateOpen(true)} className="cf-flow-link mt-1 self-start">
            Set your state for GST
          </button>
        )
      ) : null}
      {error ? <p role="alert" className="cf-flow-error">{error}</p> : null}
      {/* Phone: Continue sits at the foot of the sheet, not under a blank third (30 Dec 2026). */}
      <div aria-hidden className="max-sm:flex-1" />
      <button type="submit" disabled={busy} aria-busy={busy || undefined} className="cf-flow-btn mt-4">
        {busy ? "Saving" : "Continue"}
      </button>
    </form>
  );
}
