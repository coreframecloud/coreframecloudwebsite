import type { NextConfig } from "next";
import { STUDIO_CSP } from "./lib/csp";

// The control-plane API origin(s) the browser may call. The production origin
// is ALWAYS allowed; a valid NEXT_PUBLIC_CONTROL_PLANE_API (see lib/api-base.ts
// for what counts as valid) adds its own origin for staging / local testing.
// Unset -> exactly the production policy, unchanged.
// The Content-Security-Policy lives in lib/csp.ts (security review 17 Oct
// 2026): pages rendered by Next get it from proxy.ts (since 8 Dec 2026 a
// per-request nonce on the strict pages only, a fixed policy on prerendered
// pages; lib/page-policy.ts); the pages Vercel rewrites from the control plane
// (Studio and shared IFC reports) get STUDIO_CSP below, with no inline scripts.
const securityHeaders = [
  {
    // Two years, and tell browsers to use HTTPS before the first request is
    // ever made. Vercel terminates TLS, so this is accurate here.
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    // Stops a browser from second-guessing a Content-Type and executing a
    // response we served as data.
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    // Clickjacking. The site is never legitimately framed; it does the
    // framing (Razorpay), which this does not affect.
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    // Send the full URL only to ourselves. A verification or magic-link URL
    // must not leak to a third party through the Referer header.
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  {
    // same-origin-ALLOW-POPUPS, not same-origin: the Google sign-in flow opens
    // a cross-origin popup and reads its result back through window.opener,
    // which plain same-origin severs. The allow-popups variant still stops a
    // cross-origin page from holding a handle on this one, which is the attack
    // COOP exists for.
    key: "Cross-Origin-Opener-Policy",
    value: "same-origin-allow-popups",
  },
  {
    // same-site, not same-origin: control.coreframecloud.com and
    // studio.coreframecloud.com are siblings and do load from here. What this
    // refuses is a genuinely cross-site page embedding our resources.
    key: "Cross-Origin-Resource-Policy",
    value: "same-site",
  },
  {
    // Deprecated, and 0 is the correct value rather than the absence of the
    // header. The "1; mode=block" this replaces was actively harmful in the
    // browsers that honoured it: the auditor it switched on could be steered
    // into revealing cross-origin content a page at a time (XS-Leaks). Chrome
    // and Firefox removed it entirely; the CSP is the real defence.
    key: "X-XSS-Protection",
    value: "0",
  },
  // CROSS-ORIGIN-EMBEDDER-POLICY IS DELIBERATELY ABSENT. Scanners list it as
  // an "upcoming header", which is not a reason to set it: COEP: require-corp
  // refuses every third-party subresource that does not itself send CORP, and
  // exists to unlock SharedArrayBuffer and high-resolution timers. Nothing
  // here uses either, while YouTube embeds, GA4 and Clarity would all have to
  // start sending CORP for the site to keep working.
];


/**
 * The free IFC pre-CFD checker and DWG dimension checker do their WORK on the
 * control plane. Their PAGES are app/tools and app/dwg-check (6 Nov 2026);
 * the browser posts uploads to the same-origin /api/tools/* rewrite below.
 *
 * It is standard-library Python holding a whole IFC in memory (~200 MB and ~6 s
 * for a 100 MB model), which is a poor fit for Vercel's serverless limits and a
 * natural fit next to the API, where the supervision and logging already exist.
 *
 * Proxied rather than linked to a subdomain so the tool stays on
 * coreframecloud.com. A free tool whose whole job is to earn trust should not
 * bounce the visitor to a hostname they have to evaluate separately.
 *
 * Returned as a plain ARRAY on purpose. Array rewrites are checked after the
 * filesystem but BEFORE dynamic routes, so a dynamic route cannot swallow
 * /r/:token. In `beforeFiles` they would instead override real pages, which
 * is not what we want.
 *
 * UPLOAD CEILING: Cloudflare caps request bodies at 100 MB on Free and Pro
 * (200 MB on Business) and control.coreframecloud.com is proxied, so an upload
 * above that dies at the edge showing a Cloudflare page rather than our error.
 * The checker therefore refuses at 95 MB and the browser checks the size before
 * sending. Do not raise one limit without the other.
 */
const CONTROL_PLANE = "https://control.coreframecloud.com";

/** Every retired CFD / Studio URL (1 Dec 2026) and where it goes. */
const RETIRED_REDIRECTS = [
  ...["/cfd", "/usd/cfd", "/studio", "/go/cfd", "/go/hvac", "/usd/go/cfd", "/usd/go/hvac"].flatMap(
    (base) => [
      { source: base, destination: "/", permanent: true },
      { source: `${base}/:path*`, destination: "/", permanent: true },
    ],
  ),
  // Studio's floor-plan page still wins "sample dxf floor plan" searches (GSC, 28 Dec 2026):
  // send it to the DWG check, which now offers that sample file.
  ...["/floor-plan-to-render", "/usd/floor-plan-to-render"].flatMap((base) => [
    { source: base, destination: "/dwg-check", permanent: true },
    { source: `${base}/:path*`, destination: "/dwg-check", permanent: true },
  ]),
  // The free IFC checker presented itself as a pre-CFD check ("find what
  // breaks a CFD conversion"), so it went with CFD. /tools/render-time stays.
  { source: "/tools", destination: "/", permanent: true },
  ...["pressure-drop-calculation-hand-calc-vs-cfd", "verification-vs-validation-cfd-mesh-independence"].map((slug) => ({
    source: `/blog/${slug}`,
    destination: "/blog",
    permanent: true,
  })),
];

const nextConfig: NextConfig = {
  // Shared-element page transitions (owner, 27 Dec 2026): blog card picture -> post header.
  // Next 16.5: view transitions need no flag (node_modules/next/dist/docs/app/guides/view-transitions.md).
  // Marketing images the owner hosts on our own R2 bucket (custom domain),
  // e.g. the workstation frames in lib/workstation-frames.ts.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "media.coreframecloud.com" }],
    // 90 for the app screenshots in the workstation card: at the default 75 the
    // small UI text in them goes soft.
    qualities: [75, 90],
    // AVIF first, WebP fallback (16 Oct 2026): the full-bleed page-hero
    // pictures (components/page-hero-bg.tsx) are the LCP element on their
    // pages, and AVIF roughly halves them at the same quality.
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      /**
       * Share cards (26 Oct 2026): public marketing images that other sites and mail apps
       * embed by design (WhatsApp/LinkedIn previews, the sign-up follow-up emails). The
       * catch-all's CORP same-site made mail apps that load images directly (Apple Mail,
       * Outlook) show a broken picture. Only /og/*; everything else keeps same-site.
       * Listed after the catch-all so this value wins.
       */
      { source: "/og/:path*", headers: [{ key: "Cross-Origin-Resource-Policy", value: "cross-origin" }] },
      // The shared IFC report is still a control-plane page (no nonce, no
      // inline script): it gets the same policy. /tools and /dwg-check are
      // pages of this site since 6 Nov 2026 and get the nonce CSP from
      // proxy.ts like every other page.
      // /tools/render-time (calculator, 11 Nov 2026) is a page here too: left out.
      ...["/tools", "/tools/:path((?!render-time$).*)", "/r/:token"].map((source) => ({
        source,
        headers: [{ key: "Content-Security-Policy", value: STUDIO_CSP }],
      })),
      /**
       * Only www.coreframecloud.com may be indexed (12 Oct 2026). Vercel marks
       * per-commit PREVIEW deployments noindex by itself, but the production
       * aliases on vercel.app (coreframecloudwebsite.vercel.app,
       * coreframe-site.vercel.app) served the whole live site with no
       * X-Robots-Tag at all. The canonical tags point at www, which mostly
       * saves us, but a canonical is a hint and a header is an instruction.
       * The apex is listed so its redirect is never tagged.
       */
      {
        source: "/:path*",
        missing: [{ type: "host", value: "(www\\.)?coreframecloud\\.com" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  async rewrites() {
    return [
      // THE PAGES /tools AND /dwg-check ARE THIS SITE'S (owner, 6 Nov 2026):
      // app/tools and app/dwg-check. Only the work is proxied: the API rule
      // below, and the shared-report view, which is data-driven (each report
      // is a row in the control plane's database, rendered there with the old
      // tools.html and its script at /tools/app.js -- hence that one file).
      // EXACT paths only (security audit run-3, 29 Dec 2026): a catch-all forwarded an encoded
      // "..%2F" unchanged, so /api/tools/..%2F..%2F<x> on www reached ANY control-plane path.
      // Share tokens are secrets.token_urlsafe(12) -> base64url only, which a "%" can never match.
      { source: "/r/:token([A-Za-z0-9_-]{8,64})", destination: `${CONTROL_PLANE}/r/:token` },
      { source: "/tools/app.js", destination: `${CONTROL_PLANE}/tools/app.js` },
      // its API: the three endpoints the /tools and /dwg-check pages call, nothing else.
      { source: "/api/tools/ifc-check", destination: `${CONTROL_PLANE}/api/tools/ifc-check` },
      { source: "/api/tools/ifc-check/share", destination: `${CONTROL_PLANE}/api/tools/ifc-check/share` },
      { source: "/api/tools/dwg-check", destination: `${CONTROL_PLANE}/api/tools/dwg-check` },
      // Studio was proxied here until 1 Dec 2026; CFD and Studio are retired
      // from the website (owner), see redirects() below.
    ];
  },
  async redirects() {
    return [
      /**
       * The bring-your-own-licence CFD page is retired (owner, 13 Oct 2026):
       * CFD is the managed duct/pipe service now. Permanent, so its search
       * signal goes to the page that replaced it.
       */
      {
        source: "/ansys-cfd-gpu",
        // 23 Dec 2026: the run-your-own-solver guide is its natural home now.
        destination: "/guides/cfd-simulation",
        permanent: true,
      },
      /**
       * The CFD page moved from /cfd-intake to /cfd (owner, 13 Oct 2026).
       * Query strings (UTMs on the Instagram bio link, ads) pass through
       * automatically and the browser keeps the #fragment on a 308, so
       * /cfd-intake#sample lands on /cfd#sample. Old sign-in links carrying
       * next=/cfd-intake are mapped to /cfd in lib/return-path.ts.
       */
      { source: "/cfd-intake", destination: "/", permanent: true },
      { source: "/cfd-intake/:path*", destination: "/", permanent: true },
      {
        source: "/d5-render",
        destination: "/",
        permanent: true,
      },
      /**
       * Short legal URLs (SEO review 18 Oct 2026, T6). Google crawled /terms
       * and got a 404; the page is /terms-of-service. One hop, permanent.
       */
      /**
       * Coreframe Spaces private preview (5 Nov 2026) lives on the API host,
       * behind the same sign-in: https://control.coreframecloud.com/spaces/.
       * Its "not signed in" hand-off sends people to /login?next=/spaces/,
       * and /login, /auth/magic and /verify only return to a path on this
       * site (lib/return-path.ts) -- this hop takes them on to the app.
       * Temporary (307): the preview may move, and nothing should index it.
       */
      { source: "/spaces", destination: "https://control.coreframecloud.com/spaces/", permanent: false },
      { source: "/spaces/:path*", destination: "https://control.coreframecloud.com/spaces/", permanent: false },
      { source: "/terms", destination: "/terms-of-service", permanent: true },

      /**
       * CFD and Studio are retired from the website (owner, 1 Dec 2026:
       * "remove the CFD and studio offering completely, retire them"). Every
       * URL whose only purpose was CFD or Studio goes home, permanently; the
       * blog posts about them go to the blog. The $ copies under /usd are
       * listed too, since they are reachable directly.
       */
      ...RETIRED_REDIRECTS,
      { source: "/privacy", destination: "/privacy-policy", permanent: true },
      { source: "/refund", destination: "/refund-policy", permanent: true },

      /**
       * Retired app/[slug] stubs. Each was 40-60 words of generic copy on a URL
       * nobody linked to and Google never indexed, competing for the same
       * intent as a real page. Consolidated rather than deleted: a 301 hands
       * whatever little signal they had to the page that deserves it.
       */
      {
        source: "/revit-d5-cloud-workflow",
        destination: "/software/revit-cloud-workstation",
        permanent: true,
      },
      {
        source: "/gpu-rendering-service-india",
        destination: "/software/gpu-workstation-rental-india",
        permanent: true,
      },

      /**
       * ENSCAPE HAD TWO PAGES. /enscape-cloud-gpu (specs, live pricing, FAQ
       * schema) and /software/enscape-cloud-workstation (a short entry in the
       * software list) both targeted "Enscape cloud rendering". Search Console
       * on 20 Sep 2026 showed the outcome of splitting the signal: the thin one
       * indexed at position 39.9, the good one unknown to Google entirely.
       * One URL now, and it is the better page.
       */
      {
        source: "/software/enscape-cloud-workstation",
        destination: "/enscape-cloud-gpu",
        permanent: true,
      },

    ];
  },
};

export default nextConfig;
