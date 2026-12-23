import { currencyForCountry, parseCurrency, type Currency } from "@/lib/money";
import { countryFromCookie } from "@/lib/page-policy";

/**
 * SIGNED-IN ACCOUNT CURRENCY FOR PAGE PRICES (owner, 23 Dec 2026).
 *
 * Before sign-in, page prices follow the visitor's location (proxy.ts). After
 * sign-in they follow the ACCOUNT's currency, so a US customer (or our own
 * dollar demo account) signed in from India sees dollars on every page, not a
 * $ balance in the header above a ₹ price table. Signing out removes it and
 * the location rule applies again.
 *
 * The header (components/home/site-header.tsx) writes this cookie from the
 * API's /me/wallet `wallet_currency` once the session is confirmed;
 * forgetLocalSession() (lib/session.ts) deletes it on every sign-out path.
 * proxy.ts reads it after ?currency= and before the country.
 *
 * DISPLAY ONLY, like all visitor currency: what is charged is the account's
 * currency from the API and never this cookie. A forged value only changes
 * which copy of a public page the browser is shown.
 */
export const ACCOUNT_CURRENCY_COOKIE = "cf_acct_cur";
const MAX_AGE_S = 7 * 24 * 3600;

function readCookie(cookie: string, name: string): string | null {
  const hit = cookie.split(/;\s*/).find((c) => c.startsWith(name + "="));
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : null;
}

/** For proxy.ts: the signed-in account's currency, or null. */
export function accountCurrencyFromCookieValue(v: string | null | undefined): Currency | null {
  return parseCurrency(v ?? null);
}

/**
 * Browser only. Records the signed-in account's currency. Returns true when the
 * page now on screen was rendered in the other currency (so the caller reloads
 * once to show the account's prices). Never true on the reload itself.
 */
export function syncAccountCurrency(account: Currency): boolean {
  if (typeof document === "undefined") return false;
  const cookie = document.cookie;
  const prev = parseCurrency(readCookie(cookie, ACCOUNT_CURRENCY_COOKIE));
  const override = parseCurrency(new URLSearchParams(window.location.search).get("currency"));
  const shown: Currency = override ?? prev ?? currencyForCountry(countryFromCookie(cookie));
  if (prev !== account) {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${ACCOUNT_CURRENCY_COOKIE}=${account}; Path=/; Max-Age=${MAX_AGE_S}; SameSite=Lax${secure}`;
  }
  return !override && shown !== account;
}

/** Browser only. Back to location-based prices (sign-out, session ended). */
export function clearAccountCurrency(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${ACCOUNT_CURRENCY_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}
