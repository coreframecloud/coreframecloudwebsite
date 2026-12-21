import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  COUNTRY_COOKIE,
  cleanCountry,
  countryCookieHeader,
  countryFromCookie,
  hasUsdCopy,
  isConsentDeniedCountry,
  isConsentNoticeCountry,
  isStrictPage,
  planPage,
  publicPath,
  usdCopyPath,
} from "../lib/page-policy.ts";
import { staticScriptSrc, strictScriptSrc, SCRIPT_HOSTS } from "../lib/csp-script.ts";
import { currencyForCountry, parseCurrency } from "../lib/money.ts";

/** What proxy.ts computes before planPage (?currency= wins over the country). */
const visitorCurrency = (param: string | null, country: string | null) =>
  parseCurrency(param) ?? currencyForCountry(country);

const STRICT = [
  "/signup", "/login", "/verify", "/verify/complete", "/auth/magic", "/my-activity",
  "/org-admin", "/download", "/download/mac", "/download/anything", "/pay/abcdefghijk",
  "/checkout",
];
const STATIC = [
  "/", "/pricing", "/blog", "/blog/some-post", "/software/d5-render-cloud-workstation",
  "/privacy-policy", "/terms-of-service", "/about", "/go/gpu", "/tools/render-time",
  "/request-demo", "/signups", "/payments", "/downloads-guide", "/login-help",
];

test("strict pages are exactly the credential / account / payment / download pages", () => {
  for (const p of STRICT) assert.equal(isStrictPage(p), true, p);
  for (const p of STATIC) assert.equal(isStrictPage(p), false, p);
});

test("planPage: strict pages keep the nonce whatever the currency", () => {
  for (const cur of ["INR", "USD"] as const) {
    assert.equal(planPage("/signup", cur).strict, true);
    assert.equal(planPage("/pay/abcdefghijk", cur).strict, true);
    assert.equal(planPage("/pricing", cur).strict, false);
  }
});

test("planPage: dollar visitors are rewritten to the /usd copy, rupee visitors never", () => {
  assert.equal(planPage("/pricing", "USD").rewriteTo, "/usd/pricing");
  assert.equal(planPage("/", "USD").rewriteTo, "/usd");
  assert.equal(planPage("/privacy-policy", "USD").rewriteTo, "/usd/privacy-policy");
  assert.equal(planPage("/login", "USD").rewriteTo, "/usd/login");
  assert.equal(planPage("/pay/abcdefghijk", "USD").rewriteTo, "/usd/pay/abcdefghijk");
  assert.equal(planPage("/pricing", "INR").rewriteTo, null);
  assert.equal(planPage("/", "INR").rewriteTo, null);
  // Route handlers and nested file routes have no copy and are never rewritten.
  assert.equal(planPage("/download/windows", "USD").rewriteTo, null);
  assert.equal(planPage("/download/mac/intel", "USD").rewriteTo, null);
  assert.equal(planPage("/blog/a-post/opengraph-image", "USD").rewriteTo, null);
  assert.equal(planPage("/no-such-page", "USD").rewriteTo, null);
});

test("visitor currency: country, absent / XX / T1 = INR, ?currency= overrides", () => {
  assert.equal(visitorCurrency(null, "IN"), "INR");
  assert.equal(visitorCurrency(null, null), "INR");
  assert.equal(visitorCurrency(null, "XX"), "INR");
  assert.equal(visitorCurrency(null, "US"), "USD");
  assert.equal(visitorCurrency(null, "DE"), "USD");
  assert.equal(visitorCurrency("USD", "IN"), "USD");
  assert.equal(visitorCurrency("inr", "US"), "INR");
  assert.equal(visitorCurrency("EUR", "US"), "USD");
});

test("every page listed as having a /usd copy has one on disk", () => {
  const listed = [
    "/", "/pricing", "/blog", "/apps", "/privacy-policy", "/terms-of-service", "/refund-policy",
    "/fair-use-policy", "/data-deletion", "/trust", "/support", "/solutions", "/request-demo",
    "/how-to-use", "/dwg-check", "/help/software-licences", "/hoppity-hum", "/hoppity-hum/privacy",
    "/login", "/verify", "/verify/complete", "/auth/magic", "/my-activity", "/org-admin",
    "/download", "/download/mac", "/signup", "/checkout",
  ];
  for (const p of listed) {
    assert.equal(hasUsdCopy(p), true, p);
    const file = new URL(`../app${usdCopyPath(p)}/page.tsx`, import.meta.url);
    assert.equal(existsSync(file), true, `${p} -> ${file.pathname}`);
  }
  assert.equal(existsSync(new URL("../app/usd/pay/[token]/page.tsx", import.meta.url)), true);
});

test("strict CSP: nonce + 'strict-dynamic', never 'unsafe-inline'; static: the reverse", () => {
  const strict = strictScriptSrc("abc123==", false);
  assert.match(strict, /'nonce-abc123=='/);
  assert.match(strict, /'strict-dynamic'/);
  assert.doesNotMatch(strict, /'unsafe-inline'|'unsafe-eval'/);
  const stat = staticScriptSrc(false);
  assert.match(stat, /^script-src 'self' 'unsafe-inline' /);
  assert.doesNotMatch(stat, /nonce-|'strict-dynamic'|'unsafe-eval'/);
  for (const s of [strict, stat]) assert.ok(s.includes(SCRIPT_HOSTS));
  for (const host of [
    "https://www.googletagmanager.com", "https://connect.facebook.net", "https://www.clarity.ms",
    "https://va.vercel-scripts.com", "https://static.cloudflareinsights.com", "https://checkout.razorpay.com",
  ]) assert.ok(stat.includes(host), host);
  assert.match(staticScriptSrc(true), /'unsafe-eval'$/);
});

test("country cookie: always set, sanitised, Secure on https", () => {
  assert.equal(countryCookieHeader("de", true), `${COUNTRY_COOKIE}=DE; Path=/; Max-Age=86400; SameSite=Lax; Secure`);
  assert.equal(countryCookieHeader("", false), `${COUNTRY_COOKIE}=; Path=/; Max-Age=86400; SameSite=Lax`);
  assert.equal(cleanCountry("IN; Path=/evil"), "IN"); // only ever two letters: nothing to inject
  assert.equal(cleanCountry(";x"), "");
  assert.equal(cleanCountry("x"), "");
  assert.equal(cleanCountry(" in "), "IN");
});

test("consent defaults from the cookie: IN = notice, EEA/UK/CH = denied, else neither", () => {
  assert.equal(countryFromCookie("a=1; cf_country=IN; b=2"), "IN");
  assert.equal(countryFromCookie("cf_country=DE"), "DE");
  assert.equal(countryFromCookie("cf_country="), "");
  assert.equal(countryFromCookie("xcf_country=IN"), "");
  assert.equal(countryFromCookie(""), "");
  assert.equal(isConsentNoticeCountry("IN"), true);
  assert.equal(isConsentDeniedCountry("IN"), false);
  for (const c of ["DE", "FR", "GB", "CH", "NO"]) {
    assert.equal(isConsentDeniedCountry(c), true, c);
    assert.equal(isConsentNoticeCountry(c), false, c);
  }
  for (const c of ["US", "SG", "AE", ""]) {
    assert.equal(isConsentDeniedCountry(c), false, c);
    assert.equal(isConsentNoticeCountry(c), false, c);
  }
});

test("publicPath strips the /usd copy prefix only", () => {
  assert.equal(publicPath("/usd"), "/");
  assert.equal(publicPath("/usd/go/gpu"), "/go/gpu");
  assert.equal(publicPath("/signup"), "/signup");
  assert.equal(publicPath("/usdt"), "/usdt");
  assert.equal(publicPath(null), "/");
});
