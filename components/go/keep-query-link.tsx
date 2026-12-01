"use client";

import { useSyncExternalStore } from "react";
import { trackEvent } from "@/lib/analytics";
import { flush as flushWebEvents } from "@/lib/web-events";
import { useSignedIn } from "@/lib/use-signed-in";

/**
 * The one button on a paid landing page (/go/*), carrying the page's own
 * query string (utm_*, fbclid, gclid, ?currency=) to its destination.
 *
 * AttributionCapture has already stored the campaign in cf_attribution by the
 * time anyone clicks, and that record is what the sign-up posts. Passing the
 * query along as well costs nothing and keeps the campaign visible in the
 * next page's URL, in GA's page_location and in Meta's PageView, so a blocked
 * localStorage does not turn a paid click into "direct".
 *
 * The server renders the bare href; the browser fills the query in after
 * hydration (useSyncExternalStore, so server and client markup agree).
 */
const noop = () => () => {};

function withQuery(href: string, search: string): string {
  if (!search || search === "?") return href;
  const hashAt = href.indexOf("#");
  const path = hashAt >= 0 ? href.slice(0, hashAt) : href;
  const hash = hashAt >= 0 ? href.slice(hashAt) : "";
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}${search.replace(/^\?/, "")}${hash}`;
}

export function KeepQueryLink({
  href,
  event,
  className,
  cta,
  children,
}: {
  href: string;
  /** GA4 event name sent on click (no-op when gtag is absent). */
  event: string;
  className?: string;
  /** Label for the site beacon's cta_click (data-cf-cta), when the text is not enough. */
  cta?: string;
  children: React.ReactNode;
}) {
  const search = useSyncExternalStore(
    noop,
    () => window.location.search,
    () => "",
  );
  // A signed-in visitor on an ad page already has an account: the sign-up
  // button becomes the way to their own page (1 Dec 2026). null = not known yet.
  const signedIn = useSignedIn();
  if (signedIn && href === "/signup") {
    return (
      <a href="/my-activity" className={className} data-cf-cta={cta ? `${cta}_signed_in` : undefined} onClick={() => { trackEvent(event, { link_url: "/my-activity" }); flushWebEvents(); }}>
        Open My Activity <span aria-hidden>→</span>
      </a>
    );
  }
  return (
    <a
      href={withQuery(href, search)}
      className={`${className ?? ""} ${signedIn === null && href === "/signup" ? "cf-auth-pending" : ""}`}
      data-cf-cta={cta}
      onClick={() => { trackEvent(event, { link_url: href }); flushWebEvents(); }}
    >
      {children}
    </a>
  );
}
