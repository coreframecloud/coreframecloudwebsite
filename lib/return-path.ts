/**
 * Where to send someone once they have signed in AND finished sign-up.
 *
 * /login and /signup take `?next=` and honour it straight after the email code,
 * but a NEW account does not come back that way: it signs in from the magic
 * link in its inbox (a new page load, often a new tab), then goes through
 * /verify for the WhatsApp code, and both of those used to end on
 * /my-activity. So the page that sent them (e.g. /cfd) is remembered
 * here, in this browser, and taken back at the end of whichever path they
 * finish on: the code sign-in, /auth/magic or /verify.
 *
 * Relative paths only (no open redirect), and it expires, so a sign-up
 * abandoned today does not hijack an unrelated sign-in next week.
 */

const KEY = "cf_return_to";

const TTL_MS = 6 * 60 * 60 * 1000;

/**
 * A same-site path, or null. Rejects "//host" and "/\host", which browsers treat as
 * another origin. (Until 17 Oct 2026 the API's own CFD job page was also allowed; it
 * now redirects to /cfd/jobs/<ref> on this site, so no absolute URL is.)
 */
export function safeReturnPath(path: string | null | undefined): string | null {
  if (!path || typeof path !== "string") return null;
  if (path.length > 300) return null;
  // Security scan 8 Dec 2026 (F1): browsers strip tab/CR/LF from a URL before parsing it, so
  // "/\t/evil.example" became "//evil.example". Reject any control character, whitespace or
  // backslash anywhere, then make sure the parsed URL stays on this origin.
  if (/[\u0000-\u001F\u007F\s\\]/.test(path)) return null;
  if (!path.startsWith("/") || path.startsWith("//")) return null;
  try {
    const base = "https://www.coreframecloud.com";
    const u = new URL(path, base);
    if (u.origin !== base) return null;
    path = u.pathname + u.search + u.hash;
  } catch {
    return null;
  }
  // Security scan 9 Dec 2026 (F1): the parser removes dot segments, so "/.//evil.example" and
  // "/x/..//evil.example" normalise to "//evil.example". Check the normalised path again.
  if (!path.startsWith("/") || path.startsWith("//") || /[\u0000-\u001F\u007F\s\\]/.test(path)) return null;
  try {
    if (new URL(path, "https://www.coreframecloud.com").origin !== "https://www.coreframecloud.com") return null;
  } catch {
    return null;
  }
  // The CFD page moved from /cfd-intake to /cfd (13 Oct 2026). Sign-in links
  // and remembered paths from before the move still say /cfd-intake: accept
  // them, but store and return the new path so nobody bounces off the redirect.
  const legacy = /^\/cfd-intake(?=$|[/?#])/;
  if (legacy.test(path)) return path.replace(legacy, "/cfd");
  return path;
}

export function rememberReturnPath(path: string | null | undefined): void {
  const p = safeReturnPath(path);
  if (!p) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ p, at: Date.now() }));
  } catch {
    /* storage blocked: they land on the default page instead */
  }
}

export function peekReturnPath(): string | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as { p?: string; at?: number };
    if (!v.at || Date.now() - v.at > TTL_MS) {
      localStorage.removeItem(KEY);
      return null;
    }
    return safeReturnPath(v.p);
  } catch {
    return null;
  }
}

export function clearReturnPath(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}

/** Read and forget. */
export function takeReturnPath(): string | null {
  const p = peekReturnPath();
  clearReturnPath();
  return p;
}

/**
 * "Sign up your studio" on a team plan (/enterprise Configure sheet) links to
 * /signup?plan=<code>&gpu=<slug>. After sign-up (and /verify) the visitor goes
 * back to that plan's sheet on that GPU: /enterprise?plan=..&gpu=..#plans,
 * which opens it (components/enterprise/plan-configurator.tsx). Null unless
 * both are plain codes.
 */
export function planReturnPath(params: URLSearchParams): string | null {
  const plan = params.get("plan");
  const gpu = params.get("gpu");
  const ok = (v: string | null) => Boolean(v && /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(v));
  if (!ok(plan) || !ok(gpu)) return null;
  return `/enterprise?plan=${encodeURIComponent(plan!)}&gpu=${encodeURIComponent(gpu!)}#plans`;
}
