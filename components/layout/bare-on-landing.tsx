"use client";

import { usePathname } from "next/navigation";
import { publicPath } from "@/lib/page-policy";

/**
 * The paid-ad landing pages (owner, 20 Oct 2026: "send ad traffic to a page
 * with ONE job — clear promise, short video, one button; no menu/blog/careers").
 * They lose the strip and the header like /signup, and the site footer as well
 * (NoFooterOnAdPages): their own footer carries only the legal links. They
 * KEEP the floating WhatsApp button (owner, 20 Oct 2026: leave the site's
 * WhatsApp button as it is), so that one uses FloatOffOnSignup.
 */
const AD_LANDING_PATHS = new Set(["/go/gpu"]);

/**
 * Hides the site chrome on paid landing pages.
 *
 * On 20 Sep 2026 a campaign put 87 people on /signup and not one of them
 * submitted an email — `magic_link_tokens` recorded zero rows for the day, so
 * nobody even reached the ask. Measured on the live page, the email input sat
 * 673px down a 657px viewport: below the fold, behind a promo strip, a
 * seven-link nav, an offer box, a logo, a headline, a Google button and two
 * tabs.
 *
 * A nav bar is navigation. On a page someone arrived at because we paid for
 * their click, every link in it is an exit, and together they push the one
 * control that matters off the screen. So /signup gets no strip and no header;
 * the logo inside the form is the only way back into the site, which is the
 * point.
 *
 * It takes its children rather than importing them, because IntroStrip is an
 * async server component and cannot be imported into a client module. Rendered
 * on the server, passed in as a node, dropped here.
 *
 * Keep BARE short. Anything listed stops being reachable by the ordinary
 * browsing path, so it only makes sense for a page whose entire job is one
 * action.
 */
/** Sign-in and the sign-up flow after /signup (30 Dec 2026): sign-in, the link page and the mobile
 *  code carry their own wordmark and legal line (components/flow/flow-shell). */
const FLOW_PATHS = new Set(["/login", "/verify", "/auth/magic"]);
const BARE = new Set(["/signup", ...AD_LANDING_PATHS, ...FLOW_PATHS]);

export function BareOnLanding({ children }: { children: React.ReactNode }) {
  // publicPath: the same answer while a /usd copy is prerendered and in the browser.
  const pathname = publicPath(usePathname());
  if (pathname && BARE.has(pathname)) return null;
  return <>{children}</>;
}

/**
 * Drops the site footer (menus, guides, blog) on the paid-ad landing pages and,
 * since 27 Nov 2026, on /signup: each carries its own one-line legal footer.
 */
export function NoFooterOnAdPages({ children }: { children: React.ReactNode }) {
  // publicPath: the same answer while a /usd copy is prerendered and in the browser.
  const pathname = publicPath(usePathname());
  if (pathname && (AD_LANDING_PATHS.has(pathname) || FLOW_PATHS.has(pathname) || pathname === "/signup")) return null;
  return <>{children}</>;
}

/** The floating WhatsApp button: hidden on /signup only (owner 20 Oct 2026: keep it everywhere else, ad pages too). */
export function FloatOffOnSignup({ children }: { children: React.ReactNode }) {
  // publicPath: the same answer while a /usd copy is prerendered and in the browser.
  const pathname = publicPath(usePathname());
  if (pathname === "/signup") return null;
  return <>{children}</>;
}
