/**
 * Which page gets which treatment, decided in proxy.ts (8 Dec 2026, owner's
 * "middle way").
 *
 * Kept free of imports so tests/page-policy.test.ts can load it with plain
 * node, and so client code (lib/consent.ts, the analytics bootstrap) can share
 * the country lists without pulling in anything server-side.
 *
 * STATIC vs STRICT. Vercel's Fluid CPU budget ran out because every page was
 * rendered per request for its CSP nonce. Marketing pages are now prerendered
 * (ISR) and served with a fixed CSP ('unsafe-inline' plus the script host
 * list, lib/csp.ts staticPageCsp). The pages below keep the per-request nonce
 * and 'strict-dynamic' (lib/csp.ts pageCsp), because they take credentials,
 * carry sign-in or payment tokens, or show account data. Each of them renders
 * dynamically (await connection() in its page or layout), which is what lets
 * Next stamp the nonce on its own scripts. A strict page that was prerendered
 * would break: its static HTML has no nonce, so the strict CSP would refuse
 * Next's inline scripts. Add a page here only together with that call.
 */

/** Exact paths and path prefixes (the path itself, or the path + "/..."). */
const STRICT_PREFIXES = [
  "/signup", // sign-up: email, Google sign-in, the first session cookie
  "/login", // sign-in: email code / password
  "/verify", // finish sign-up: email + mobile codes (and /verify/complete)
  "/auth", // /auth/magic: the magic-link token arrives in the URL fragment
  "/my-activity", // the signed-in dashboard: wallet, sessions, top-ups (Razorpay)
  "/org-admin", // team administration: members, roles, spend
  "/download", // the Connect app download (signed installer links), and /download/mac
  "/pay", // /pay/<token>: a payment link, Razorpay checkout
  "/checkout", // /checkout?buy=<plan>: pay for a ready-made plan from /pricing (Razorpay)
];

export function isStrictPage(pathname: string): boolean {
  return STRICT_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

/**
 * Pages with a dollar copy under app/usd/ (see the comment at the top of
 * proxy.ts). Since 8 Dec 2026 every page a visitor can land on has one, even
 * when its body shows no price (legal pages, help, account pages): the copy is
 * then a plain re-export of the page, and exists so the site chrome rendered
 * by the root layout (the footer's tax line, the layout's structured-data
 * text) can tell from the route which currency the page is in, without the
 * layout reading the request (which would make every page dynamic again).
 */
const PAGES = new Set([
  "/end-sessions",
  "/",
  "/pricing",
  // The Warm-up explained in full (owner, 27 Dec 2026): quotes its live price.
  "/warm-up",
  "/enterprise",
  "/about",
  "/links",
  "/press",
  "/compute-nodes",
  "/lumion-cloud-gpu",
  "/enscape-cloud-gpu",
  "/d5-render-cloud-workstation",
  "/d5-render-vs-local-gpu",
  "/coreframe-vs-irender",
  "/vram-for-architectural-rendering",
  "/cloud-rendering-for-architects",
  "/architectural-visualization",
  "/cloud-workstation-vs-render-farm",
  "/virtual-workstation-vs-gpu-server",
  // Price guide (owner, 17 Dec 2026): quotes every live rate.
  "/gpu-workstation-rental-cost",
  // AEO plan 1 Nov 2026 (A6): both quote the live "from" rate.
  "/vast-ai-alternative-windows-workstation",
  "/best-cloud-workstations-for-architects",
  // The guides index (23 Dec 2026); each guide is in PAGE_PATTERNS.
  "/guides",
  "/video-animation-rendering",
  // The sign-up page quotes the intro offer and the hourly rate (18 Oct 2026).
  "/signup",
  // The paid landing pages (owner, 20 Oct 2026): one price, in the visitor's currency.
  "/go/gpu",
  // The free render-time calculator (28 Oct 2026): the one /tools page Next
  // serves itself; every other /tools path is the control plane's IFC checker.
  "/tools/render-time",
  // Content quick wins (11 Nov 2026): quotes both cards' live rates.
  "/rtx-a4000-vs-rtx-a5000",
  // The college page (1 Dec 2026): its app screens show the wallet and limits.
  "/education",
  // Re-export copies (8 Dec 2026): same body for everyone, chrome in the
  // visitor's currency. Legal pages state the currency rules for everyone.
  "/blog",
  "/apps",
  "/data-deletion",
  "/dwg-check",
  "/fair-use-policy",
  "/help/software-licences",
  "/hoppity-hum",
  "/hoppity-hum/privacy",
  "/how-to-use",
  "/privacy-policy",
  "/refund-policy",
  "/request-demo",
  "/solutions",
  "/support",
  "/terms-of-service",
  "/trust",
  // Strict pages (re-export copies too).
  "/login",
  "/verify",
  "/verify/complete",
  "/auth/magic",
  "/my-activity",
  "/org-admin",
  "/download",
  "/download/mac",
  "/checkout",
]);

/** Dynamic routes with a /usd copy: exactly one segment after the prefix, so
 *  a nested file route (/blog/<slug>/opengraph-image) is never rewritten. */
const PAGE_PATTERNS = [/^\/software\/[^/]+$/, /^\/blog\/[^/]+$/, /^\/pay\/[^/]+$/, /^\/guides\/[^/]+$/, /^\/preview\/home-[abc]$/, /^\/home-ab\/[ab]$/];
// ^ /preview/home-a|b|c: the three home layouts under review (27 Dec 2026, noindex, not in the sitemap).

export function hasUsdCopy(pathname: string): boolean {
  return PAGES.has(pathname) || PAGE_PATTERNS.some((re) => re.test(pathname));
}

/** The /usd copy's path for a public path that has one. */
export function usdCopyPath(pathname: string): string {
  return pathname === "/" ? "/usd" : `/usd${pathname}`;
}

/**
 * "/usd/pricing" -> "/pricing", anything else unchanged. usePathname() is the
 * rewritten /usd path while a dollar copy is prerendered and the browser's
 * public path once it runs, so client code that compares paths uses this to
 * get the same answer on both sides (no hydration mismatch).
 */
export function publicPath(pathname: string | null | undefined): string {
  if (!pathname) return "/";
  if (pathname === "/usd") return "/";
  return pathname.startsWith("/usd/") ? pathname.slice(4) : pathname;
}

/**
 * What proxy.ts does with one page request, given the visitor's display
 * currency (?currency= override, else CF-IPCountry; lib/money.ts).
 */
export function planPage(
  pathname: string,
  currency: "INR" | "USD",
): { strict: boolean; rewriteTo: string | null } {
  return {
    strict: isStrictPage(pathname),
    rewriteTo: currency === "USD" && hasUsdCopy(pathname) ? usdCopyPath(pathname) : null,
  };
}

/* ------------------------------------------------------------------ */
/* Consent regions (moved from app/layout.tsx, 8 Dec 2026).            */
/* ------------------------------------------------------------------ */

/**
 * The visitor's Cloudflare country, handed to the browser in this cookie by
 * proxy.ts on every page response (always overwritten, so a stale or forged
 * value lasts one page at most). Static pages cannot read the request, so the
 * consent defaults below are decided in the browser from it. Not HttpOnly on
 * purpose: client code must read it. It identifies nobody (a country code).
 */
export const COUNTRY_COOKIE = "cf_country";

/** Two letters, upper case, or "" (absent / malformed). */
export function cleanCountry(v: string | null | undefined): string {
  const c = (v ?? "").trim().toUpperCase().slice(0, 2);
  return /^[A-Z0-9]{2}$/.test(c) ? c : "";
}

/** The country from a document.cookie string ("" when there is none). */
export function countryFromCookie(cookie: string): string {
  const hit = cookie.split(/;\s*/).find((c) => c.startsWith(COUNTRY_COOKIE + "="));
  return hit ? cleanCountry(decodeURIComponent(hit.slice(COUNTRY_COOKIE.length + 1))) : "";
}

/**
 * Owner decision 26 Nov 2026: in India the analytics and ad tags run by default
 * (notice in the privacy policy, opt-out under "Cookie settings") until the DPDP
 * Act's consent provisions take effect; then remove "IN" here and visitors are
 * asked first again. lib/consent.ts records these visitors as "notice", never as
 * "granted", so the later re-ask knows who never pressed Accept.
 */
export const CONSENT_NOTICE_REGIONS = ["IN"];

/**
 * The EEA, the UK and Switzerland. Since the consent bar (10 Nov 2026) every
 * visitor starts with Consent Mode v2 denied and no tag loaded until Accept;
 * this list only keeps the first-party beacon anonymous in these regions even
 * after Accept (lib/web-events.ts), as it was before the bar.
 */
export const CONSENT_DENIED_REGIONS = [
  "AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IE","IT","LV",
  "LT","LU","MT","NL","PL","PT","RO","SK","SI","ES","SE","IS","LI","NO","GB","CH",
];

export function isConsentNoticeCountry(country: string): boolean {
  return CONSENT_NOTICE_REGIONS.includes(country);
}

export function isConsentDeniedCountry(country: string): boolean {
  return CONSENT_DENIED_REGIONS.includes(country);
}

/** The Set-Cookie value proxy.ts sends on every page response. */
export function countryCookieHeader(country: string, secure: boolean): string {
  return `${COUNTRY_COOKIE}=${cleanCountry(country)}; Path=/; Max-Age=86400; SameSite=Lax${secure ? "; Secure" : ""}`;
}

/* ------------------------------------------------------------------ */
/* Home A/B test (owner, 27 Dec 2026): layout A "The clock" vs B "See it". */
/* ------------------------------------------------------------------ */

/** Which home layout this browser sees; sticky, readable by the page's analytics (lib/web-events.ts). */
export const HOME_VARIANT_COOKIE = "cf_home";
export type HomeVariant = "a" | "b";
export const HOME_VARIANTS: readonly HomeVariant[] = ["a", "b"];

export function parseHomeVariant(v: string | null | undefined): HomeVariant | null {
  const x = (v ?? "").trim().toLowerCase();
  return x === "a" || x === "b" ? x : null;
}

/** The route each variant is rendered at; proxy.ts rewrites / to it. */
export function homeVariantPath(v: HomeVariant): string {
  return `/home-ab/${v}`;
}

/** 60 days, the whole page (the home page reads it, the funnel events carry it). Not HttpOnly: the beacon reads it. */
export function homeVariantCookieHeader(v: HomeVariant, secure: boolean): string {
  return `${HOME_VARIANT_COOKIE}=${v}; Path=/; Max-Age=${60 * 24 * 3600}; SameSite=Lax${secure ? "; Secure" : ""}`;
}
