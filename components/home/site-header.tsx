"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { publicPath } from "@/lib/page-policy";
import { useState, useEffect, useMemo, useRef, useSyncExternalStore, MouseEvent } from "react";
import { Menu, X } from "lucide-react";
import { CoreframeWordmarkAtlas } from "@/components/brand/coreframe-wordmark-atlas";
import { trackEvent } from "@/lib/analytics";
import { hoursLabel, introOfferFor, introOfferForAccount } from "@/lib/rate-card";
import { formatMoney, parseCurrency, type Currency } from "@/lib/money";
import { useRateCard } from "@/lib/use-rate-card";
import { API_BASE } from "@/lib/api-base";
import { forgetLocalSession, signOutThisSession } from "@/lib/session-cookie";
import { COOKIE_SESSION, adoptLegacyToken, apiFetch } from "@/lib/session";
import { OFFERINGS, STUDIO_NOTICE, type OfferingStatus } from "@/lib/offerings";
import { WALLET_CHANGED_EVENT } from "@/components/wallet/wallet-events";
import { clearAccountCurrency, syncAccountCurrency } from "@/lib/account-currency";
import { useExit } from "@/lib/use-exit";

// True on the client after hydration, false during SSR — without a setState
// in an effect (react-hooks/set-state-in-effect).
const noopSubscribe = () => () => {};
const subscribeStorage = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};
function readCachedUserRaw(): string | null {
  try {
    return localStorage.getItem("cf_customer_user");
  } catch {
    return null;
  }
}
function useMounted(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

/**
 * The nav leads with the THREE services, as equals (owner, 13 Oct 2026: "Our
 * 3 service offering must be on hero and highlighted"): GPU workstations, CFD
 * and Studio, each with its status, then Pricing and Enterprise. Names,
 * order, links and status come from lib/offerings.ts, the same list the
 * homepage hero cards and the footer read.
 *
 * The per-application SEO pages (D5, Lumion, Enscape) stay out of the nav;
 * they are reached from the body, the footer and search.
 */
/**
 * Pages that open on a dark full-bleed hero. There the header starts
 * transparent with white text over the image and turns solid white once the
 * page scrolls (the SiteGround pattern, 11 Oct 2026). Everywhere else it
 * starts solid. Add a path here only if its first section is a dark hero.
 */
// Empty since 1 Dec 2026: the home page's dark hero was removed (owner);
// it now opens on a light section, so the header starts solid everywhere.
const DARK_HERO = new Set<string>([]);

/** `note`: a neutral tag for something named but not on sale (Studio, 1 Dec 2026). */
type NavLink = { label: string; href: string; status?: OfferingStatus; blurb?: string; note?: string };

const serviceLinks: NavLink[] = OFFERINGS.map((o) => ({
  label: o.name,
  href: o.href,
  // "Live" goes unsaid in the bar; the two newer services carry a tag.
  status: o.status === "Live" ? undefined : o.status,
  blurb: o.blurb,
}));

const navLinks: NavLink[] = [
  ...serviceLinks,
  { label: "Pricing", href: "/pricing" },
  { label: "Enterprise", href: "/enterprise" },
  // Owner, 1 Dec 2026: Studio stays visible by name with an "Under
  // development" tag. Not for sale: it links to the notice page, last in the bar.
  { label: STUDIO_NOTICE.label, href: STUDIO_NOTICE.href, note: STUDIO_NOTICE.tag },
];

/** The neutral tag: ink tint, never the yellow (the primary action's) or the blue. */
function NoteTag({ text, overHero }: { text: string; overHero: boolean }) {
  return (
    <span
      className={`rounded-full px-1.5 py-0.5 text-[10.5px] leading-none font-semibold tracking-[0.08em] whitespace-nowrap uppercase ${
        overHero ? "bg-white/15 text-white" : "bg-ink/[0.07] text-ink-2"
      }`}
    >
      {text}
    </span>
  );
}

function NavTag({ status, overHero }: { status: OfferingStatus; overHero: boolean }) {
  // Quiet on purpose (27 Nov 2026). A solid blue "New" beside two nav links
  // was the loudest thing in the bar, louder than "Get started": the accent
  // belongs to the one action. Tint and ink here; blue fill on the button.
  const tone = overHero ? "bg-white/15 text-white" : "bg-blue/10 text-blue-ink";
  return (
    <span className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none font-semibold tracking-[0.08em] uppercase ${tone}`}>
      {status === "Opening soon" ? "Soon" : status}
    </span>
  );
}

interface WalletData {
  wallet_balance_rupees: number;
  hourly_rate_rupees_per_hour: number;
  // Paid-first onboarding (10 Oct 2026); absent on an older control plane,
  // in which case the header shows the plain "My Activity" link.
  paid_access?: boolean;
  intro_offer_available?: boolean;
  min_topup_rupees_now?: number;
  // First top-up A/B (22 Oct 2026): this account's own offer (arm, price,
  // hours, bonus); the button quotes these, never the rate card's numbers.
  intro_variant?: string | null;
  intro_offer_price_rupees_now?: number | null;
  intro_offer_hours_now?: number | null;
  intro_offer_bonus_rupees_now?: number | null;
  // Unified wallet (13 Oct 2026): one wallet for GPU, CFD and Studio. Part of
  // the balance may be the intro bonus, which only GPU time can spend.
  spendable_everywhere_rupees?: number;
  gpu_only_bonus_rupees?: number;
  // The Rs 99 Studio starter: the whole wallet and its Studio-only part.
  wallet_total_rupees?: number;
  studio_only_rupees?: number;
  // Two currencies (15 Oct 2026). `wallet_currency` is the ACCOUNT's currency,
  // fixed at sign-up: every top-up figure (min_topup_rupees_now) is in it.
  // `billing_currency` is the currency of the wallet that pays, which is the
  // organisation's for a member of one: the balance figures are in it. Both
  // absent on an older control plane, which is INR-only.
  wallet_currency?: string | null;
  billing_currency?: string | null;
}

interface AuthState {
  token: string;
  user: { full_name: string; email: string; id: string; role?: string; customer_type?: string; status?: string; account_number?: number | null };
  wallet: WalletData | null;
}

// Stroke 2.25 (~1.2px at 13px) matches the stem of the 12px semibold balance beside it.
function WalletIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="14" x="2" y="5" rx="2" />
      <path d="M2 10h20" />
      <circle cx="17" cy="15" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function UserAvatar({ initials, accountNumber, onSignOut }: { initials: string; accountNumber?: number | null; onSignOut: () => void }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: globalThis.MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    if (dropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownOpen]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setDropdownOpen((p) => !p)}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-rule-strong bg-paper-2 text-xs font-semibold text-ink transition hover:border-rule-strong hover:bg-paper-2"
        aria-label="User menu"
      >
        {initials}
      </button>
      {dropdownOpen && (
        <div className="absolute top-10 right-0 z-50 w-[220px] max-w-[calc(100vw-2rem)] rounded-cf border border-rule bg-paper py-1 shadow-xl">
          {/*
            Account number, front and centre. It is the first thing support asks
            for and the reference on every invoice, so it belongs where someone
            can read it out without hunting. Safe to display: it identifies the
            account but authorises nothing — joining an organisation needs a
            join code, never this number.
          */}
          {accountNumber ? (
            <div className="border-b border-rule px-4 py-2.5">
              <div className="cf-eyebrow">
                Account number
              </div>
              <div className="mt-0.5 font-mono text-sm break-all text-ink select-all">
                {accountNumber}
              </div>
            </div>
          ) : null}
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full items-center px-4 py-2.5 text-sm text-ink-2 transition hover:bg-paper-2 hover:text-ink"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { closing: menuClosing, requestClose: closeMenu } = useExit(() => setOpen(false));
  // publicPath: "/usd/pricing" while a dollar copy is prerendered, "/pricing"
  // in the browser; both must read as "/pricing" (8 Dec 2026).
  const pathname = publicPath(usePathname());
  const mounted = useMounted();
  const [fetchedAuth, setAuth] = useState<AuthState | null>(null);
  // Signed in as far as this browser knows: the account side of the bar is
  // drawn at once from the cached record (owner bug, 1 Dec 2026: "Sign in /
  // Get started" stayed up until the wallet and profile requests had both
  // answered). The requests below then fill in the wallet and the fresh role.
  // The raw string is the store's snapshot, so it is stable between renders.
  const userRaw = useSyncExternalStore(subscribeStorage, readCachedUserRaw, () => null);
  const cachedAuth = useMemo<AuthState | null>(() => {
    if (!userRaw) return null;
    try {
      return { token: COOKIE_SESSION, user: JSON.parse(userRaw), wallet: null };
    } catch {
      return null;
    }
  }, [userRaw]);
  const auth = fetchedAuth ?? cachedAuth;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // A page that has just re-read the wallet (My activity, after a top-up or
  // when the tab regains focus) hands the fresh status over, so the pill
  // never shows the old balance next to a page showing the new one.
  useEffect(() => {
    const onWallet = (e: Event) => {
      const w = (e as CustomEvent<WalletData | null>).detail;
      if (!w) return;
      setAuth((a) => (a ? { ...a, wallet: { ...(a.wallet ?? {}), ...w } } : a));
    };
    window.addEventListener(WALLET_CHANGED_EVENT, onWallet);
    return () => window.removeEventListener(WALLET_CHANGED_EVENT, onWallet);
  }, []);

  useEffect(() => {
    // The session is the API's HttpOnly cookie (lib/session.ts). What is kept
    // here is only the cached user record, so the header can render at once.
    const userRaw = localStorage.getItem("cf_customer_user");
    if (!userRaw) {
      // Signed out: page prices follow the location again (owner, 23 Dec 2026).
      clearAccountCurrency();
      // No cached user: nothing to show. An old bearer, if any, is still
      // swapped for a cookie session so the next page load sees it.
      void adoptLegacyToken();
      return;
    }
    const token = COOKIE_SESSION;

    let cachedUser: AuthState["user"];
    try {
      cachedUser = JSON.parse(userRaw);
    } catch {
      return;
    }

    // Fetch wallet + fresh user info (so role/customer_type are always current)
    Promise.all([apiFetch(`${API_BASE}/me/wallet`), apiFetch(`${API_BASE}/me`)])
      .then(async ([walletRes, meRes]) => {
        if (walletRes.status === 401 || meRes.status === 401) throw new Error("unauthorized");
        // 403 = a valid but verification-scoped session. The account exists and
        // the person IS signed in — they just cannot use the product yet. Keep
        // the session so "Sign out" works and stays truthful; the header used
        // to say "Sign out" while every page said "please sign in".
        if (walletRes.status === 403 || meRes.status === 403) {
          setAuth({ token, user: { ...cachedUser, status: "pending_approval" }, wallet: null });
          return;
        }
        const wallet: WalletData = walletRes.ok ? await walletRes.json() : null;
        const freshUser = meRes.ok ? await meRes.json() : null;
        // Merge fresh role/customer_type into cached user
        const user = freshUser
          ? { ...cachedUser, role: freshUser.role, customer_type: freshUser.customer_type,
              status: freshUser.status ?? cachedUser?.status }
          : cachedUser;
        // Persist updated role so other pages see it
        localStorage.setItem("cf_customer_user", JSON.stringify(user));
        setAuth({ token, user, wallet });
        // Signed in: every page's prices follow the ACCOUNT's currency, not the
        // location (owner, 23 Dec 2026; lib/account-currency.ts). Reload once
        // if this page was rendered in the other currency.
        const acct = parseCurrency(wallet?.wallet_currency);
        if (acct && syncAccountCurrency(acct)) window.location.reload();
      })
      .catch(() => {
        // Session ended (expired, revoked, or the refresh chain ran out)
        forgetLocalSession();
        setAuth(null);
        // Tell every useSignedIn() on the page: a storage event does not fire
        // in the tab that made the change.
        window.dispatchEvent(new Event("storage"));
      });
  }, []);

  async function handleSignOut() {
    // Before the reload, or the reload cancels it and the job page on control
    // stays signed in as someone who believes they signed out. The API
    // revokes this session's token too, so a copy of it stops working.
    await adoptLegacyToken();
    await signOutThisSession();
    forgetLocalSession();
    setAuth(null);
    window.location.reload();
  }

  function handleLogoClick(e: MouseEvent<HTMLAnchorElement>) {
    trackEvent("logo_click", { location: "header", path: pathname });
    if (pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.history.replaceState({}, "", "/");
      setOpen(false);
    }
  }

  const accountNumber = auth?.user?.account_number ?? null;
  const initials = auth?.user?.full_name
    ? auth.user.full_name.trim().charAt(0).toUpperCase()
    : "?";

  // What the account CTA should be. Pending: finish sign-up. Active but never
  // paid: the first top-up, with the intro offer's hours when it is still
  // claimable — all numbers from the wallet status and the rate card.
  const pending = auth?.user?.status === "pending_approval";
  const needsTopup = !pending && auth?.wallet?.paid_access === false;
  // The ACCOUNT's currency, as the API reports it (never the visitor's
  // country): a USD account sees dollars everywhere in the header, an INR
  // account rupees (owner, 18 Oct 2026).
  const accountCur: Currency = parseCurrency(auth?.wallet?.wallet_currency) ?? "INR";
  const balanceCur: Currency = parseCurrency(auth?.wallet?.billing_currency) ?? accountCur;
  // Only fetched for the one visitor who will see the offer. The offer in the
  // account's currency: the rupee one, or the dollar one while the API
  // publishes usd.intro_offer.
  const card = useRateCard(needsTopup && auth?.wallet?.intro_offer_available === true);
  // ... with this account's own price and hours (first top-up A/B, 22 Oct 2026).
  const intro = auth?.wallet?.intro_offer_available === true
    ? introOfferForAccount(introOfferFor(card, accountCur), auth.wallet)
    : null;
  const topupAmount = auth?.wallet?.min_topup_rupees_now ?? intro?.price ?? null;
  const topupLabel = topupAmount
    ? `Add ${formatMoney(topupAmount, accountCur)}${intro && intro.price === topupAmount ? ` · ${hoursLabel(intro.hours, true)}` : ""}`
    : "Add funds to start";

  // ONE number everywhere (unified wallet, 13 Oct 2026): "Wallet ₹X" / "$X",
  // the same wallet that pays for GPU time, CFD and Studio. The GPU-only
  // welcome bonus is inside X; the tooltip and /my-activity name it
  // separately. Rupees round down to the rupee; dollars to the cent.
  const money0 = (x: number) =>
    balanceCur === "USD"
      ? formatMoney(Math.floor(x * 100) / 100, "USD")
      : `₹${Math.floor(x).toLocaleString("en-IN")}`;
  const balance =
    auth?.wallet != null
      ? `Wallet ${money0(auth.wallet.wallet_total_rupees ?? auth.wallet.wallet_balance_rupees)}`
      : null;
  const gpuOnly = auth?.wallet?.gpu_only_bonus_rupees ?? 0;
  const studioOnly = auth?.wallet?.studio_only_rupees ?? 0;
  const balanceTitle =
    (gpuOnly > 0 || studioOnly > 0) && auth?.wallet?.spendable_everywhere_rupees != null
      ? [
          `${money0(auth.wallet.spendable_everywhere_rupees)} for GPU time`,
          gpuOnly > 0 ? `${money0(gpuOnly)} welcome bonus for GPU time` : "",
          studioOnly > 0 ? `Studio-only ${money0(studioOnly)}` : "",
        ].filter(Boolean).join(" + ") + ". Add funds"
      : "Your Coreframe wallet for GPU workstations. Add funds";

  const overHero = DARK_HERO.has(pathname) && !scrolled && !open;
  const linkTone = overHero ? "text-white/80 hover:text-white" : "text-ink-2 hover:text-ink";

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        DARK_HERO.has(pathname) ? "-mb-16" : ""
      } ${
        overHero
          ? "border-transparent bg-transparent"
          : "border-rule bg-white/95 shadow-[0_1px_12px_rgba(16,17,19,0.06)] backdrop-blur-xl"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link href="/" aria-label="COREFRAME Home" className="flex min-h-11 shrink-0 items-center" onClick={handleLogoClick}>
          <CoreframeWordmarkAtlas iconSize={44} compact variant={overHero ? "light" : "dark"} />
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Main" className="hidden flex-1 items-center justify-center gap-7 xl:flex">
          {navLinks.map((item, i) => (
            <span key={item.href} className="flex items-center gap-7">
              {/* A hairline between the three services and Pricing/Enterprise. */}
              {i === serviceLinks.length ? (
                <span aria-hidden className={`h-4 w-px ${overHero ? "bg-white/30" : "bg-rule-strong"}`} />
              ) : null}
              <Link
                href={item.href}
                className={`inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap transition ${
                  overHero ? linkTone : pathname === item.href ? "text-ink" : "text-ink-2 hover:text-ink"
                }`}
                onClick={() => trackEvent("nav_click", { label: item.label, location: "header_nav" })}
              >
                {item.label}
                {item.status ? <NavTag status={item.status} overHero={overHero} /> : null}
                {item.note ? <NoteTag text={item.note} overHero={overHero} /> : null}
              </Link>
            </span>
          ))}
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden shrink-0 items-center gap-3 xl:flex">
          {mounted && auth ? (
            <>
              {/* Wallet chip — display only until Razorpay payment page is live */}
              {balance && (
                /* The chip was inert and captioned "Recharge coming soon".
                   It is the most obvious place a customer clicks to add money,
                   so it now goes where that happens. */
                <Link
                  href="/my-activity#add-funds"
                  title={balanceTitle}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold bg-blue/10 text-blue border border-blue/20 px-2.5 py-1 rounded-full transition hover:bg-blue/20 hover:text-blue"
                  onClick={() => trackEvent("wallet_chip_click", { location: "header" })}
                >
                  <WalletIcon />
                  {balance}
                </Link>
              )}
              {/* Account link. A pending account cannot load My Activity — the
                  API refuses it — so the label has to say what the link
                  actually does. The href was already conditional here while the
                  label stayed "My Activity", which sent people to a
                  verification page they had not asked for. The mobile menu got
                  this right; the desktop nav did not. */}
              {pending ? (
                <Link
                  href="/verify"
                  className="text-sm font-semibold text-blue transition hover:text-blue-ink"
                  onClick={() => trackEvent("finish_signup_click", { location: "header_cta" })}
                >
                  Finish sign-up
                </Link>
              ) : needsTopup ? (
                <Link
                  href="/my-activity?topup=1"
                  className="inline-flex items-center justify-center rounded-cf bg-blue px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-blue"
                  onClick={() => trackEvent("first_topup_click", { location: "header_cta" })}
                >
                  {topupLabel}
                </Link>
              ) : (
                <Link
                  href="/my-activity"
                  className={`text-sm font-medium transition ${linkTone}`}
                  onClick={() => trackEvent("my_activity_click", { location: "header_cta" })}
                >
                  My Activity
                </Link>
              )}
              {/* Org admin link — visible only to org_admin role */}
              {auth.user?.role === "org_admin" && (
                <Link
                  href="/org-admin"
                  className="text-sm font-medium text-blue/80 transition hover:text-blue"
                  onClick={() => trackEvent("org_admin_click", { location: "header_cta" })}
                >
                  Org Portal
                </Link>
              )}
              {/* Avatar + dropdown */}
              <UserAvatar initials={initials} accountNumber={accountNumber} onSignOut={handleSignOut} />
            </>
          ) : !mounted ? (
            // Not known yet (server render, first paint): the signed-out pair
            // is in the HTML for size and for no-script browsers, but hidden,
            // so a signed-in visitor never sees "Get started" flash.
            <span className="cf-auth-pending inline-flex items-center gap-3" aria-hidden="true">
              <span className="text-sm font-medium">Sign in</span>
              <span className="inline-flex min-h-10 items-center rounded-full px-5 py-2 text-sm font-semibold">Get started</span>
            </span>
          ) : (
            <>
              <Link
                href="/login"
                className={`text-sm font-medium transition ${linkTone}`}
                onClick={() => trackEvent("signin_click", { location: "header_cta" })}
              >
                Sign in
              </Link>
              {/* The bar's one filled control. An ink pill again (1 Dec 2026,
                  UX review): the pages now carry ink pills and ONE yellow Pay,
                  and a blue button in the bar was a third button colour on
                  every screen. It goes to /signup, the page headed "Create
                  your account"; "Sign in" beside it keeps /login. */}
              <Link
                href="/signup"
                className={`inline-flex min-h-10 items-center justify-center rounded-full px-5 py-2 text-sm font-semibold transition ${
                  overHero ? "bg-white text-ink hover:bg-white/90" : "bg-ink text-white hover:bg-[#2a2d33]"
                }`}
                onClick={() => trackEvent("signup_click", { location: "header_cta" })}
              >
                Get started
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => {
            if (open) closeMenu();
            else setOpen(true);
            trackEvent("mobile_menu_toggle", { open: !open });
          }}
          className={`inline-flex h-11 w-11 items-center justify-center rounded-full border xl:hidden ${
            overHero ? "border-white/30 bg-white/10 text-white" : "border-rule bg-paper-2 text-ink"
          }`}
        >
          {/* Both icons stay mounted so the swap can blur-fade (app/globals.css,
              .cf-icon-swap). Stroke 1.75 matches the 14px medium nav text. */}
          <span className="cf-icon-swap" aria-hidden="true">
            <Menu size={18} strokeWidth={1.75} data-on={!open} />
            <X size={18} strokeWidth={1.75} data-on={open} />
          </span>
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="cf-menu-open border-t border-rule bg-paper-2 xl:hidden" data-closing={menuClosing || undefined}>
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
            <p className="px-3 pt-1 pb-1 text-[12.5px] font-semibold tracking-[0.1em] text-ink-3 uppercase">Services</p>
            {serviceLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  setOpen(false);
                  trackEvent("nav_click", { label: item.label, location: "mobile_menu" });
                }}
                className="flex flex-col rounded-cf px-3 py-2.5 transition hover:bg-paper"
              >
                <span className="flex items-center gap-2 text-[15px] font-semibold text-ink">
                  {item.label}
                  {item.status ? <NavTag status={item.status} overHero={false} /> : null}
                </span>
                <span className="text-[13px] text-ink-2">{item.blurb}</span>
              </Link>
            ))}
            <div className="my-2 h-px bg-rule" aria-hidden />
            {navLinks.slice(serviceLinks.length).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  setOpen(false);
                  trackEvent("nav_click", { label: item.label, location: "mobile_menu" });
                }}
                className="flex min-h-11 items-center gap-2 rounded-cf px-3 py-2.5 text-sm font-medium text-ink transition hover:bg-paper hover:text-ink"
              >
                {item.label}
                {item.note ? <NoteTag text={item.note} overHero={false} /> : null}
              </Link>
            ))}
            {mounted && auth ? (
              <div className="mt-3 flex flex-col gap-2">
                {balance && (
                  <div className="flex items-center gap-2 px-3 py-2">
                    <Link
                      href="/my-activity#add-funds"
                      onClick={() => { setOpen(false); trackEvent("wallet_chip_click", { location: "mobile_menu" }); }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold bg-blue/10 text-blue border border-blue/20 px-2.5 py-1 rounded-full"
                    >
                      <WalletIcon />
                      {balance}
                    </Link>
                    <span className="text-sm text-ink-2">{auth.user.full_name}</span>
                  </div>
                )}
                {/* An unverified account cannot load My Activity — the API
                    refuses its verification-scoped token — so send it to the
                    step that actually unblocks the person. */}
                {needsTopup && (
                  <Link
                    href="/my-activity?topup=1"
                    onClick={() => { setOpen(false); trackEvent("first_topup_click", { location: "mobile_menu" }); }}
                    className="rounded-cf bg-blue px-3 py-2.5 text-sm font-semibold text-white"
                  >
                    {topupLabel}
                  </Link>
                )}
                <Link
                  href={pending ? "/verify" : "/my-activity"}
                  onClick={() => { setOpen(false); trackEvent(pending ? "finish_signup_click" : "my_activity_click", { location: "mobile_menu" }); }}
                  className="rounded-cf px-3 py-2.5 text-sm font-medium text-ink transition hover:bg-paper-2 hover:text-ink"
                >
                  {pending ? "Finish sign-up" : "My Activity"}
                </Link>
                {auth.user?.role === "org_admin" && (
                  <Link
                    href="/org-admin"
                    onClick={() => { setOpen(false); trackEvent("org_admin_click", { location: "mobile_menu" }); }}
                    className="rounded-cf px-3 py-2.5 text-sm font-medium text-blue/80 transition hover:bg-paper-2 hover:text-blue"
                  >
                    Org Portal
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => { setOpen(false); handleSignOut(); }}
                  className="rounded-cf px-3 py-2.5 text-left text-sm font-medium text-ink-2 transition hover:bg-paper-2 hover:text-ink"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="mt-3 flex gap-3">
                <Link
                  href="/login"
                  onClick={() => { setOpen(false); trackEvent("signin_click", { location: "mobile_menu" }); }}
                  className="flex-1 inline-flex min-h-11 items-center justify-center rounded-full border border-rule-strong px-5 py-2.5 text-sm font-medium text-ink"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => { setOpen(false); trackEvent("signup_click", { location: "mobile_menu" }); }}
                  className="flex-1 inline-flex min-h-11 items-center justify-center rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Get started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
