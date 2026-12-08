"use client";

import { usePageCurrency } from "@/components/layout/page-currency";
import type { Currency } from "@/lib/money";
import { DESCRIPTION_KEY } from "@/lib/json-ld-currency";

type Json = null | boolean | number | string | Json[] | { [k: string]: Json };

function fill(node: Json, texts: Record<string, string>): Json {
  if (Array.isArray(node)) return node.map((n) => fill(n, texts));
  if (node && typeof node === "object") {
    const out: { [k: string]: Json } = {};
    for (const [k, v] of Object.entries(node)) {
      if (k === DESCRIPTION_KEY) {
        if (typeof v === "string" && texts[v]) out.description = texts[v];
      } else {
        out[k] = fill(v, texts);
      }
    }
    return out;
  }
  return node;
}

/**
 * The root layout's structured data (8 Dec 2026). The graph is built on the
 * server; the only part that depends on the visitor is the text of the intro
 * offers, which must name an amount only in the page's own currency (one
 * currency per visitor, owner 18 Oct 2026). The layout cannot read the request
 * any more, so it hands over both texts and this picks by the route
 * (components/layout/page-currency.tsx). Rendered on the server, so the HTML a
 * crawler reads already holds the right one. Not executed by the browser
 * (application/ld+json), so it needs no CSP nonce.
 */
export function LayoutJsonLd({ graph, texts }: { graph: Json; texts: Record<Currency, Record<string, string>> }) {
  const currency = usePageCurrency();
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(fill(graph, texts[currency])) }}
    />
  );
}
