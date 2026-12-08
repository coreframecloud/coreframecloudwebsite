"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { mirrorPageView, remirrorPageView, trackRoutePageView } from "@/lib/analytics";
import { readIntroVariant } from "@/lib/attribution";
import { onConsentChange } from "@/lib/consent";
import { countryFromCookie, isConsentDeniedCountry } from "@/lib/page-policy";
import { isLanding, isSignupHref, newEventId } from "@/lib/meta-ids";
import { flush, init, markSignupIntent, track } from "@/lib/web-events";

/**
 * The site's funnel beacon, mounted once in the root layout (lib/web-events.ts).
 *
 * Per route change: one page_view (path + referrer: the external referrer on
 * the first page, the previous path after that), the page's own view event
 * (pricing_view, go_page_view with the A/B arm, signup_view, login_code_view,
 * verify_view), section_seen once per tagged section (`data-cf-section`,
 * 40 % visible) and cta_click for every primary button or sign-up link,
 * delegated so server components need no handler.
 *
 * Renders nothing. The browser's own location is used for paths (never
 * usePathname's value, which is the /usd rewrite on a dollar visitor); the
 * hook only tells us the route changed. The consent region (EEA, UK, CH: no
 * visitor cookie there) comes from Cloudflare's country, which proxy.ts puts
 * in the cf_country cookie on every page (8 Dec 2026: the layout can no
 * longer read the request).
 */
export function WebEvents() {
  const pathname = usePathname();
  const prev = useRef<string | null>(null);

  useEffect(() => {
    let denied = false;
    try {
      denied = isConsentDeniedCountry(countryFromCookie(document.cookie));
    } catch {
      /* cookies blocked: nothing can be stored anyway */
    }
    init(denied);
  }, []);

  // Accept given after the first page view: that PageView's server copy was
  // dropped with the anonymous batch, so queue it again (the server keeps one
  // copy per event id whatever happens).
  useEffect(() => onConsentChange((choice) => {
    if (choice === "granted" && window.__cfPvId) remirrorPageView(window.__cfPvId);
  }), []);

  useEffect(() => {
    let path = "/";
    try {
      path = window.location.pathname || "/";
    } catch {
      return;
    }
    const first = prev.current === null;
    let ref: string | undefined = prev.current ?? undefined;
    if (ref === undefined) {
      try {
        const r = document.referrer;
        // The referring site only, never its path or query (10 Nov 2026).
        if (r && new URL(r).host !== window.location.host) ref = `https://${new URL(r).host}/`.slice(0, 120);
      } catch {
        /* malformed referrer */
      }
    }
    prev.current = path;
    let landing = false;
    try {
      landing = isLanding(first, document.referrer, window.location.host);
    } catch {
      /* no referrer access */
    }
    track("page_view", { ref, title: (document.title || "").slice(0, 80) }, landing);

    // Meta PageView with an event id (24 Nov 2026). The pixel's init fires
    // the first page's PageView itself with window.__cfPvId; every later
    // route gets a fresh id and its own PageView. Both get a server copy.
    try {
      if (first) {
        window.__cfPvId = window.__cfPvId || newEventId("pv");
        mirrorPageView(window.__cfPvId);
      } else {
        const loaded = typeof window.fbq === "function";
        const id = newEventId("pv");
        window.__cfPvId = id;
        trackRoutePageView(id, loaded);
      }
    } catch {
      /* never break the page */
    }

    // The page's own view event, derived here so a page needs no code.
    const isGo = path === "/go" || path.startsWith("/go/");
    if (isGo) {
      track("go_page_view", { arm: readIntroVariant() ?? undefined, page: path.split("/")[2] || "" });
    } else if (path === "/pricing") {
      track("pricing_view");
    } else if (path === "/signup") {
      track("signup_view");
    } else if (path === "/login") {
      track("login_code_view");
    } else if (path === "/verify" || path.startsWith("/verify/")) {
      track("verify_view", { step: path.split("/")[2] || "" });
    }

    // Sections, once each per page. Rescanned once after the client-rendered
    // parts (rate card ladders, dialogs) have had time to appear.
    const seen = new Set<string>();
    const io = typeof IntersectionObserver === "function"
      ? new IntersectionObserver(
          (entries) => {
            for (const en of entries) {
              if (!en.isIntersecting) continue;
              const el = en.target as HTMLElement;
              const name = el.dataset.cfSection || el.id;
              io?.unobserve(el);
              if (!name || seen.has(name)) continue;
              seen.add(name);
              track("section_seen", { section: name });
              if (name === "ladder") track("catalog_view", { where: path });
            }
          },
          { threshold: 0.4 },
        )
      : null;
    const scan = () => {
      if (!io) return;
      document.querySelectorAll<HTMLElement>("[data-cf-section]").forEach((el) => {
        const name = el.dataset.cfSection || el.id;
        if (name && !seen.has(name)) io.observe(el);
      });
    };
    scan();
    const rescan = window.setTimeout(scan, 1500);

    // Primary buttons and sign-up links, wherever they are.
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const el = target?.closest?.(
        "[data-cf-cta], a.cf-btn-primary, button.cf-btn-primary, a[href='/signup'], a[href^='/signup?'], a[href^='/signup#']",
      ) as HTMLElement | null;
      if (!el) return;
      const href = el.getAttribute("href") || undefined;
      const cta = (el.dataset.cfCta || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40);
      track("cta_click", { cta, href: href?.slice(0, 120), where: path });
      if (isSignupHref(href)) markSignupIntent();
      if (href && !href.startsWith("#")) flush();
    };
    document.addEventListener("click", onClick, true);

    return () => {
      window.clearTimeout(rescan);
      io?.disconnect();
      document.removeEventListener("click", onClick, true);
    };
    // pathname is the trigger; the path itself is read from the browser.
  }, [pathname]);

  return null;
}
