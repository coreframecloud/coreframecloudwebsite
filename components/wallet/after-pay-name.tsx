"use client";

import { useEffect, useState } from "react";
import { API_BASE } from "@/lib/api-base";
import { apiFetch } from "@/lib/session";
import { apiErrorText } from "@/lib/api-error";
import { fetchIndianGstStates, type GstState } from "@/lib/validation";

const API = API_BASE;

/**
 * The optional last step after a first payment (owner, 30 Dec 2026): the name
 * is never asked before paying. "Your name (for invoices)", and for India the
 * GST state only if they want to set it (Karnataka is the default). Skip is
 * always one tap. Saves through POST /me/name and POST /verification/location.
 */
export function AfterPayName({ india, onDone }: { india: boolean; onDone: () => void }) {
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
    if (!n && !state) return onDone();
    if (n && n.length < 2) return setError("Enter your name.");
    setBusy(true);
    try {
      if (n) {
        const r = await apiFetch(`${API}/me/name`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ full_name: n }),
        });
        if (!r.ok) throw new Error(apiErrorText(r.status, await r.json().catch(() => null)));
      }
      if (state) {
        const r = await apiFetch(`${API}/verification/location`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ country_code: "IN", state_code: state }),
        });
        if (!r.ok) throw new Error(apiErrorText(r.status, await r.json().catch(() => null)));
      }
      onDone();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Couldn't save that. You can add it later in My Activity.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} noValidate className="mt-8 border-t border-[var(--flow-line)] pt-6">
      <label htmlFor="cf-after-name" className="cf-flow-label">
        Your name <span className="font-normal text-ink-3">(for invoices, optional)</span>
      </label>
      <input
        id="cf-after-name"
        value={name}
        onChange={(e) => { setName(e.target.value); setError(""); }}
        className="cf-flow-input"
        placeholder="Full name"
        autoComplete="name"
        maxLength={120}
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
          <button type="button" onClick={() => setStateOpen(true)} className="cf-flow-link mt-1">
            Set your state for GST
          </button>
        )
      ) : null}
      {error ? <p role="alert" className="cf-flow-error">{error}</p> : null}
      <div className="mt-4 flex items-center gap-3">
        <button type="submit" disabled={busy} aria-busy={busy || undefined} className="cf-flow-btn cf-flow-btn-quiet w-auto flex-1">
          {busy ? "Saving" : "Save"}
        </button>
        <button type="button" onClick={onDone} className="cf-flow-link px-3">Skip</button>
      </div>
    </form>
  );
}
