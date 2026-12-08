"use client";

import { useEffect } from "react";
import { hasConsent } from "@/lib/consent";
import { takeLinkToken } from "@/lib/link-token";

/**
 * Third-party tags: Google (GA4 + Ads), Meta pixel, Microsoft Clarity.
 *
 * NONE of them loads before the visitor presses Accept on the consent bar
 * (owner decision 10 Nov 2026; lib/consent.ts, components/consent/
 * consent-banner.tsx), except in India, where they run by default with notice
 * (owner decision 26 Nov 2026; "notice" in lib/consent.ts, decided from the
 * cf_country cookie proxy.ts sets). Google Consent Mode v2 is set to denied
 * for everyone FIRST, before gtag.js is ever requested; then, if consent is
 * already there (cookie, or the India default), the tags load at once,
 * otherwise on the cf-consent event. The pixel and Clarity still wait for
 * window load (they cost ~3 s of main thread on a phone; 12 Oct 2026). Meta
 * events fired before the pixel existed are replayed from the in-memory queue
 * (and the stored one, kept only with consent).
 *
 * WHY A CLIENT COMPONENT (8 Dec 2026). This was an inline <Script> in the
 * root layout carrying the request's CSP nonce, and reading the nonce made
 * every page dynamic. As part of Next's own bundle it now runs under both
 * policies (lib/csp.ts): on a strict page the bundle is trusted by its nonce
 * and the scripts it inserts run under 'strict-dynamic'; on a static page
 * 'self' covers the bundle and the host list covers what it inserts.
 *
 * Ids are NEXT_PUBLIC_* values inlined at BUILD time, validated to the shape
 * each platform issues; a malformed one loads nothing. Conversions themselves
 * are sent from lib/analytics.ts (trackConversion).
 */
const META_PIXEL_ID = /^\d{5,20}$/.test(process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "")
  ? process.env.NEXT_PUBLIC_META_PIXEL_ID
  : undefined;
const GOOGLE_ADS_ID = /^AW-\d{5,20}$/.test(process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "")
  ? process.env.NEXT_PUBLIC_GOOGLE_ADS_ID
  : undefined;
/**
 * GA4 measurement id. Env-driven since 12 Oct 2026 so a new GA4 property can be
 * swapped in from Vercel without a code change; falls back to the property the
 * site has reported to since launch, so an unset variable never silently
 * switches analytics off. Set NEXT_PUBLIC_GA4_ID="off" to disable GA4 (Google
 * Ads still loads through gtag.js when NEXT_PUBLIC_GOOGLE_ADS_ID is set).
 */
const GA4_ENV = process.env.NEXT_PUBLIC_GA4_ID ?? "G-BX4WY4GBSZ";
const GA4_ID = /^G-[A-Z0-9]{6,16}$/.test(GA4_ENV) ? GA4_ENV : undefined;
/** The id gtag.js is loaded with: GA4 if present, else the Ads tag. */
const GTAG_LOADER_ID = GA4_ID ?? GOOGLE_ADS_ID;
const CLARITY_ID = "wb428x6n53";

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: unknown;
  loaded: boolean;
  version: string;
};

type TagWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  fbq?: Fbq;
  _fbq?: Fbq;
  clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
  __cfLoadTags?: () => void;
  __cfTagsBooted?: boolean;
  __cfPvId?: string;
  __cfMetaQueue?: { event?: string; params?: Record<string, unknown>; eventID?: string; at: number }[];
};

function boot(): void {
  const w = window as TagWindow;
  const d = document;
  // Security review 8 Dec 2026: /auth/magic carries a one-time sign-in token in its address,
  // and the Meta pixel sent the full address (token included) to Facebook before the page
  // could strip it. Take the token off the address bar BEFORE any tag can read it.
  takeLinkToken();
  if (w.__cfTagsBooted) return;
  w.__cfTagsBooted = true;

  w.dataLayer = w.dataLayer || [];
  // gtag must push the arguments object itself (gtag.js reads it that way).
  // eslint-disable-next-line prefer-rest-params
  const gtag = function () { w.dataLayer!.push(arguments); } as (...args: unknown[]) => void;
  w.gtag = w.gtag || gtag;
  w.gtag("consent", "default", {
    ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
    analytics_storage: "denied",
  });

  let loaded = false;
  const add = (src: string, before?: boolean) => {
    const t = d.createElement("script");
    t.async = true;
    t.src = src;
    const first = d.getElementsByTagName("script")[0];
    if (before && first?.parentNode) first.parentNode.insertBefore(t, first);
    else d.head.appendChild(t);
  };
  const late = (fn: () => void) => {
    if (d.readyState === "complete") fn();
    else w.addEventListener("load", fn, { once: true });
  };

  const load = () => {
    if (loaded) return;
    loaded = true;
    w.gtag!("consent", "update", {
      ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted",
      analytics_storage: "granted",
    });
    if (GTAG_LOADER_ID) {
      w.gtag!("set", "url_passthrough", true);
      w.gtag!("js", new Date());
      if (GA4_ID) w.gtag!("config", GA4_ID);
      if (GOOGLE_ADS_ID) w.gtag!("config", GOOGLE_ADS_ID);
      add(`https://www.googletagmanager.com/gtag/js?id=${GTAG_LOADER_ID}`);
    }
    if (META_PIXEL_ID) {
      late(() => {
        if (!w.fbq) {
          const n = function (...args: unknown[]) {
            if (n.callMethod) n.callMethod(...args);
            else n.queue.push(args);
          } as Fbq;
          w.fbq = n;
          if (!w._fbq) w._fbq = n;
          n.push = n;
          n.loaded = true;
          n.version = "2.0";
          n.queue = [];
          add("https://connect.facebook.net/en_US/fbevents.js", true);
        }
        const fbq = w.fbq;
        fbq("init", META_PIXEL_ID);
        if (!w.__cfPvId) {
          try { w.__cfPvId = "pv." + w.crypto.randomUUID(); }
          catch { w.__cfPvId = "pv." + Date.now().toString(16) + "-" + Math.random().toString(16).slice(2, 14); }
        }
        fbq("track", "PageView", {}, { eventID: w.__cfPvId });
        try {
          let q = JSON.parse(localStorage.getItem("cf_meta_queue") || "[]") as NonNullable<TagWindow["__cfMetaQueue"]>;
          localStorage.removeItem("cf_meta_queue");
          q = q.concat(w.__cfMetaQueue || []);
          w.__cfMetaQueue = [];
          q.forEach((e) => {
            if (e && e.event && Date.now() - e.at < 864e5)
              fbq("track", e.event, e.params || {}, e.eventID ? { eventID: e.eventID } : undefined);
          });
        } catch {
          /* storage blocked or a malformed queue */
        }
      });
    }
    late(() => {
      if (!w.clarity) {
        const c = function (...args: unknown[]) { (c.q = c.q || []).push(args); } as NonNullable<TagWindow["clarity"]>;
        w.clarity = c;
      }
      add(`https://www.clarity.ms/tag/${CLARITY_ID}`, true);
    });
  };
  w.__cfLoadTags = load;
  // hasConsent() also writes the India default ("notice") on the first page,
  // so the tags start at once and the API sees the same answer at sign-up.
  if (hasConsent()) load();
  w.addEventListener("cf-consent", (e) => {
    if ((e as CustomEvent).detail === "granted") load();
  });
}

export function ConsentedTags() {
  useEffect(() => {
    try {
      boot();
    } catch {
      /* never break the page */
    }
  }, []);
  return null;
}
