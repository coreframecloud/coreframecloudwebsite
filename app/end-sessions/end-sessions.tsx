"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { API_BASE } from "@/lib/api-base";
import { apiFetch, isSignedIn } from "@/lib/session";

type Row = {
  id: number;
  login_time: string;
  gpu_name?: string | null;
  hourly_rate_rupees_per_hour?: number | null;
  currency?: string | null;
};

type State =
  | { kind: "loading" }
  | { kind: "signed-out" }
  | { kind: "error"; message: string }
  | { kind: "list"; rows: Row[] }
  | { kind: "ended"; count: number };

function since(iso: string): string {
  const start = new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(iso) ? iso : iso + "Z").getTime();
  const mins = Math.max(0, Math.round((Date.now() - start) / 60000));
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

function rate(r: Row): string | null {
  const v = r.hourly_rate_rupees_per_hour;
  if (v == null) return null;
  return (r.currency || "INR").toUpperCase() === "USD"
    ? `$${v.toFixed(2)} an hour`
    : `₹${Math.round(v).toLocaleString("en-IN")} an hour`;
}

export default function EndSessions() {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!isSignedIn()) {
      setState({ kind: "signed-out" });
      return;
    }
    try {
      const r = await apiFetch(`${API_BASE}/sessions/active`, { cache: "no-store" });
      if (r.status === 401 || r.status === 403) {
        setState({ kind: "signed-out" });
        return;
      }
      if (!r.ok) throw new Error(String(r.status));
      setState({ kind: "list", rows: (await r.json()) as Row[] });
    } catch {
      setState({ kind: "error", message: "We couldn't load your sessions. Please try again in a moment." });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function endAll() {
    setBusy(true);
    try {
      const r = await apiFetch(`${API_BASE}/sessions/end-all-for-user`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keep_signed_in: true }),
      });
      if (!r.ok) throw new Error(String(r.status));
      const body = (await r.json()) as { ended_sessions?: unknown[] };
      setState({ kind: "ended", count: body.ended_sessions?.length ?? 0 });
    } catch {
      setState({
        kind: "error",
        message: "We couldn't end your sessions. Please try again, or end them in Coreframe Connect.",
      });
    } finally {
      setBusy(false);
    }
  }

  const one = state.kind === "list" && state.rows.length === 1;

  return (
    <main className="mx-auto w-full max-w-xl px-5 py-16 sm:py-24">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">End my sessions</h1>

      {state.kind === "loading" && <p className="mt-6 text-muted-foreground">Checking your sessions…</p>}

      {state.kind === "signed-out" && (
        <div className="mt-6 space-y-5">
          <p className="text-muted-foreground">
            Sign in to see and end any workstation session that is still running.
          </p>
          <Button asChild size="lg" className="px-5">
            <Link href="/login?next=%2Fend-sessions">Sign in</Link>
          </Button>
        </div>
      )}

      {state.kind === "error" && (
        <div className="mt-6 space-y-5">
          <p className="text-muted-foreground">{state.message}</p>
          <Button size="lg" variant="outline" className="px-5" onClick={() => void load()}>
            Try again
          </Button>
        </div>
      )}

      {state.kind === "list" && state.rows.length === 0 && (
        <div className="mt-6 space-y-5">
          <p className="text-muted-foreground">You have no sessions running, so nothing is being billed.</p>
          <Button asChild size="lg" variant="outline" className="px-5">
            <Link href="/my-activity">Go to My activity</Link>
          </Button>
        </div>
      )}

      {state.kind === "list" && state.rows.length > 0 && (
        <div className="mt-6 space-y-6">
          <p className="text-muted-foreground">
            {one ? "This session is running and billed until you end it." : "These sessions are running and billed until you end them."}
          </p>
          <ul className="divide-y divide-border rounded-cf border border-border">
            {state.rows.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="font-medium">{r.gpu_name || "Workstation"}</span>
                <span className="text-right text-sm text-muted-foreground">
                  running {since(r.login_time)}
                  {rate(r) ? ` · ${rate(r)}` : ""}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted-foreground">
            Save your work first. Ending a session closes the workstation; files on your project drive and My disk
            are kept.
          </p>
          <Button size="lg" variant="destructive" className="px-5" disabled={busy} onClick={() => void endAll()}>
            {busy ? "Ending…" : one ? "End session" : "End all sessions"}
          </Button>
        </div>
      )}

      {state.kind === "ended" && (
        <div className="mt-6 space-y-5">
          <p className="text-muted-foreground">
            Done. {state.count === 1 ? "Your session has ended" : `${state.count} sessions have ended`} and billing has
            stopped.
          </p>
          <Button asChild size="lg" variant="outline" className="px-5">
            <Link href="/my-activity">Go to My activity</Link>
          </Button>
        </div>
      )}
    </main>
  );
}
