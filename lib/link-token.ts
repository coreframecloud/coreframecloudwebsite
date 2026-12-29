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

/* Until 29 Dec 2026 the site kept a masked "this browser asked for a link" marker here and
 * skipped the confirm step on a match. A different address with the same first letter and
 * domain matched too (audit run-3, #5). The API now binds a link to the browser that asked
 * with an HttpOnly cookie and says so in magic-link-preview (same_browser). Only the old
 * marker's cleanup is left. */
const REQ_KEY = "cf_link_requested";

export function forgetLinkRequest(): void {
  try { localStorage.removeItem(REQ_KEY); } catch { /* nothing to clear */ }
}
