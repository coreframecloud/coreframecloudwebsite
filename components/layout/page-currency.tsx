"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import type { Currency } from "@/lib/money";

/**
 * The currency of the page being shown, for the SITE CHROME in the root layout
 * (8 Dec 2026). Only valid in components the root layout renders itself
 * (outside {children}): there the selected child segment is "usd" exactly when
 * proxy.ts rewrote a dollar visitor to the app/usd copy of the page.
 *
 * Why the route and not the request: the root layout used to read the
 * visitor's currency from a request header, which made every page render per
 * request. The route is known while the page is prerendered and again in the
 * browser (it comes from the router tree in the page's own payload, not from
 * the address bar), so the server HTML is already in the right currency and
 * hydration changes nothing: no flash of the other currency.
 *
 * DISPLAY ONLY, like all visitor currency (lib/money.ts).
 */
export function usePageCurrency(): Currency {
  return useSelectedLayoutSegment() === "usd" ? "USD" : "INR";
}

/** The footer's tax line, in the page's currency. */
export function FooterTaxNote() {
  return <>{usePageCurrency() === "USD" ? "Prices in US dollars, no GST" : "All prices include GST"}</>;
}
