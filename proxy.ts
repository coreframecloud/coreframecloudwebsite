import { NextResponse, type NextRequest } from "next/server";
import { newNonce, pageCsp, staticPageCsp } from "@/lib/csp";
import { currencyForCountry, parseCurrency } from "@/lib/money";
import {
  countryCookieHeader,
  HOME_VARIANT_COOKIE,
  homeVariantCookieHeader,
  homeVariantPath,
  parseHomeVariant,
  planPage,
  type HomeVariant,
} from "@/lib/page-policy";
import { usdTargetPath } from "@/lib/usd-path";
import { ACCOUNT_CURRENCY_COOKIE, accountCurrencyFromCookieValue } from "@/lib/account-currency";

/**
 * Visitor currency — DISPLAY ONLY (owner, 15 Oct 2026).
 *
 * A visitor whose Cloudflare CF-IPCountry is anything but India (absent, "XX"
 * and "T1" count as India) is shown the US-dollar prices. What a customer is
 * CHARGED never depends on this: account currency is fixed at sign-up from
 * the billing country, and the top-up dialog reads it from the API.
 *
 * ONE CURRENCY PER VISITOR (owner, 18 Oct 2026): "for Indian users, only
 * Indian prices should be there, even the meter, even the GPU rates and
 * everything. And for a foreign customer, they should show it in dollars."
 * Every customer-visible price on a page is in the visitor's currency only:
 * no "$x outside India" beside a rupee price, no "₹x in India" on the dollar
 * copy, no two-currency table. (This replaces the 18 Oct SEO pass that put
 * both currencies in every price sentence so US-based crawlers would read
 * rupee prices.) Legal pages state the currency rules for everyone and are
 * the exception. The structured data keeps an INR Offer (India) and a USD
 * Offer (elsewhere) on both copies, since it is invisible and describes real
 * regional pricing; its TEXT fields (descriptions, FAQ and HowTo text) follow
 * the page's currency, as they must match what is visible.
 *
 * WHY A REWRITE, NOT headers() IN THE PAGE. Each priced page is rendered
 * from a view component twice: the public route in rupees and
 * app/usd/<route> in dollars (lib/page-policy.ts lists them). This proxy
 * rewrites a USD visitor to the /usd copy; the URL in the browser stays the
 * public one, and so does the canonical. Both copies are prerendered (8 Dec
 * 2026), and Vercel caches each under its own path. Cloudflare does not cache
 * these HTML responses (cf-cache-status: DYNAMIC), so one URL serving two
 * variants is safe; if a Cloudflare "cache everything" rule is ever added for
 * them, it must key on the country. (A `Vary: CF-IPCountry` header was tried
 * and dropped: Next's renderer writes its own Vary on these pages and
 * replaces anything set here or in next.config.ts headers().)
 *
 * THE SITE CHROME (the footer's tax line, the layout's structured-data text)
 * is in the root layout, which both copies share. Since 8 Dec 2026 it no
 * longer asks the request (that made every page dynamic): it reads the route
 * instead (components/layout/page-currency.tsx: the root layout's child
 * segment is "usd" on a dollar copy). So EVERY page a visitor can land on has
 * a /usd copy, a plain re-export where the body has no price (legal pages,
 * help, account pages), and a dollar visitor is rewritten to it.
 *
 * PREFETCHES GO THROUGH HERE TOO (8 Dec 2026). The matcher used to skip
 * next/link prefetches. With prerendered pages a prefetch carries the whole
 * page, so a skipped one would hand a dollar visitor the rupee copy on the
 * next click.
 *
 * SEO: Googlebot and most crawlers crawl from the US and so index the dollar
 * copy. Accepted by the owner; do not work around it with visible dual prices.
 *
 * SIGNED IN (owner, 23 Dec 2026): a signed-in account's currency (cookie
 * cf_acct_cur, lib/account-currency.ts) overrides the country, so the whole
 * site follows the account after sign-in and the location before it.
 *
 * `?currency=USD|INR` overrides both, for testing. A direct hit on
 * /usd/... is redirected to the public URL with ?currency=USD, so the variant
 * paths never become pages of their own (and they are not in the sitemap).
 */

/**
 * STRICT OR STATIC (8 Dec 2026, owner's "middle way"; lib/page-policy.ts).
 *
 * Strict pages (sign-up, sign-in, account, payment, download) get a fresh
 * nonce per request: it goes on the request's CSP header, from which Next
 * reads it and stamps its own scripts while rendering the page dynamically,
 * and the policy goes on the response (lib/csp.ts pageCsp).
 *
 * Every other page is prerendered and gets the fixed policy (staticPageCsp)
 * on the response. Any CSP / x-nonce header the client sent is dropped from
 * the request, so a render can never pick up a nonce someone else chose.
 *
 * A response without our CSP would be one where an injected inline script
 * runs, so every exit path below carries one.
 */
function cspFor(request: NextRequest, strict: boolean): { headers: Headers; csp: string } {
  const headers = new Headers(request.headers);
  headers.delete("x-nonce");
  headers.delete("content-security-policy");
  // Request headers nothing reads since 8 Dec 2026; dropped so a client
  // cannot hand a stale meaning to anything that might read them again.
  headers.delete("x-cf-currency");
  headers.delete("x-cf-country");
  if (!strict) return { headers, csp: staticPageCsp() };
  const nonce = newNonce();
  const csp = pageCsp(nonce);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", csp);
  return { headers, csp };
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const secure = request.nextUrl.protocol === "https:";

  if (pathname === "/usd" || pathname.startsWith("/usd/")) {
    const target = request.nextUrl.clone();
    // Collapse leading slashes (security audit 26 Nov 2026): "/usd//evil.example"
    // must land on "/evil.example" on this site, never a protocol-relative
    // "//evil.example" that a browser would treat as another host.
    target.pathname = usdTargetPath(pathname);
    target.searchParams.set("currency", "USD");
    const redirect = NextResponse.redirect(target, 307);
    redirect.headers.set("Content-Security-Policy", staticPageCsp());
    return redirect;
  }

  // The home page A/B test (owner, 27 Dec 2026): / is served as layout A or B,
  // 50/50, sticky per browser (cookie cf_home). ?home=a|b forces one (and
  // sticks, for checking). A direct hit on a variant route goes back to /.
  const variantHit = /^\/home-ab\/([ab])$/.exec(pathname);
  if (variantHit) {
    const target = request.nextUrl.clone();
    target.pathname = "/";
    target.searchParams.set("home", variantHit[1]);
    const redirect = NextResponse.redirect(target, 307);
    redirect.headers.set("Content-Security-Policy", staticPageCsp());
    return redirect;
  }
  let homeVariant: HomeVariant | null = null;
  let setHomeCookie = false;
  if (pathname === "/") {
    const forced = parseHomeVariant(request.nextUrl.searchParams.get("home"));
    const kept = parseHomeVariant(request.cookies.get(HOME_VARIANT_COOKIE)?.value);
    homeVariant = forced ?? kept ?? (Math.random() < 0.5 ? "a" : "b");
    setHomeCookie = homeVariant !== kept;
  }
  const pagePath = homeVariant ? homeVariantPath(homeVariant) : pathname;

  const country = request.headers.get("cf-ipcountry");
  const currency =
    parseCurrency(request.nextUrl.searchParams.get("currency")) ??
    accountCurrencyFromCookieValue(request.cookies.get(ACCOUNT_CURRENCY_COOKIE)?.value) ??
    currencyForCountry(country);
  const plan = planPage(pagePath, currency);
  const { headers, csp } = cspFor(request, plan.strict);
  let response: NextResponse;
  const rewriteTo = plan.rewriteTo ?? (pagePath !== pathname ? pagePath : null);
  if (rewriteTo) {
    const target = request.nextUrl.clone();
    target.pathname = rewriteTo;
    response = NextResponse.rewrite(target, { request: { headers } });
  } else {
    response = NextResponse.next({ request: { headers } });
  }
  response.headers.set("Content-Security-Policy", csp);
  // The visitor's country for the consent defaults (lib/page-policy.ts
  // COUNTRY_COOKIE), always overwritten. Static pages cannot read the request,
  // so the browser reads this before any tag starts.
  response.headers.append("Set-Cookie", countryCookieHeader(country ?? "", secure));
  if (homeVariant && setHomeCookie) response.headers.append("Set-Cookie", homeVariantCookieHeader(homeVariant, secure));
  return response;
}

export const config = {
  matcher: [
    /*
     * Every page. Not: API routes, Next's static files and images, /studio
     * (rewritten from the control plane, its own policy in next.config.ts),
     * the shared IFC report (/r/, also rewritten) and the control-plane files
     * under /tools/ -- but /tools itself is a page here since 6 Nov 2026 and
     * MUST match, so it carries a CSP --, (so must the
     * render-time calculator, /tools/render-time), and anything with a file
     * extension (robots.txt, sitemap.xml, images, fonts).
     */
    {
      source:
        "/((?!api/|_next/static|_next/image|studio|tools/(?!render-time)|r/|favicon\\.ico|.*\\.[a-zA-Z0-9]+$).*)",
    },
    // Payment links (/pay/<token>) ALWAYS get the strict nonce CSP (security audit run-3, 29 Dec 2026):
    // about 60% of tokens contain a dot, which the "file extension" exclusion above skipped, so the
    // Razorpay page was served with no CSP at all.
    { source: "/pay/:token*" },
  ],
};
