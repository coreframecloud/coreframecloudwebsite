/**
 * The one-time sign-in token on /auth/magic (#t=..., or ?t= in links mailed before 17 Oct 2026).
 *
 * Read once per page load, kept on window, and the address bar cleaned at once. Whoever runs
 * first calls this: the magic page, or the consented tag loader (security review 8 Dec 2026:
 * the Meta pixel booted first and sent the full address, token included, to Facebook). Kept on
 * window rather than in a module so two bundles share one copy, and a remounted page still
 * finds it after the address bar is clean.
 */
type TokenWindow = Window & { __cfLinkToken?: string | null };

export function takeLinkToken(): string | null {
  if (typeof window === "undefined") return null;
  const w = window as TokenWindow;
  if (w.__cfLinkToken !== undefined) return w.__cfLinkToken;
  if (!w.location.pathname.startsWith("/auth/magic")) return null;
  const fromHash = new URLSearchParams(w.location.hash.slice(1)).get("t");
  const fromQuery = new URLSearchParams(w.location.search).get("t");
  const token = fromHash || fromQuery || null;
  if (token) {
    try {
      w.history.replaceState(null, "", "/auth/magic");
    } catch {
      /* the token is still read; only the cleanup failed */
    }
  }
  w.__cfLinkToken = token;
  return token;
}

/* ── "This browser asked for the link" ─────────────────────────────────────────
 * Security scan 8 Dec 2026 (F2): /auth/magic asks "Sign in as a•••@x?" before using a link,
 * so a link forged by someone else cannot silently sign a visitor into the wrong account.
 * When THIS browser requested the link for that same address in the last hour, there is
 * nothing to confirm and the page signs straight in (owner: sign-in must not get worse). */
const REQ_KEY = "cf_link_requested";
const REQ_TTL_MS = 60 * 60 * 1000;

export function maskAddress(addr: string): string {
  const [local, domain] = addr.trim().toLowerCase().split("@");
  return domain ? `${local.slice(0, 1)}•••@${domain}` : "•••";
}

export function rememberLinkRequest(addr: string): void {
  try {
    localStorage.setItem(REQ_KEY, JSON.stringify({ m: maskAddress(addr), at: Date.now() }));
  } catch {
    /* storage blocked: the page just asks for one tap */
  }
}

export function requestedHere(masked: string): boolean {
  try {
    const v = JSON.parse(localStorage.getItem(REQ_KEY) || "null") as { m?: string; at?: number } | null;
    return !!v && v.m === masked.toLowerCase() && typeof v.at === "number" && Date.now() - v.at < REQ_TTL_MS;
  } catch {
    return false;
  }
}

export function forgetLinkRequest(): void {
  try { localStorage.removeItem(REQ_KEY); } catch { /* nothing to clear */ }
}
