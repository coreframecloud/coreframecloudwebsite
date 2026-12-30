"use client";

import { clearReturnPath, peekReturnPath, planReturnPath, rememberReturnPath, safeReturnPath } from "@/lib/return-path";
import { goAfterSignIn, signOutThisSession } from "@/lib/session-cookie";
import { SESSION_MODE_HEADERS, adoptLegacyToken, isSignedIn, rememberUser } from "@/lib/session";
import { useState, useEffect, useRef } from "react";
import {
  COUNTRIES,
  INDIA,
  countryFromDial,
  defaultDialCountry,
  fetchCountries,
  fetchIndianGstStates,
  fetchIpCountry,
  ipMismatchMessage,
  validateGstin,
  validatePhone,
  type Country,
  type GstState,
} from "@/lib/validation";
import { goToGoogleSignIn, readAttribution } from "@/lib/attribution";
import { markPendingSignup, trackSignupIfNew, trackSignupLead } from "@/lib/analytics";
import { flush as flushWebEvents, markSignupIntent, track as trackWebEvent } from "@/lib/web-events";
import { OtpInput } from "@/components/ui/otp-input";
import { API_BASE } from "@/lib/api-base";
import { REGION_UNAVAILABLE_TEXT, apiErrorText, caughtErrorText, looksLikeEmail } from "@/lib/api-error";
import { suggestEmail } from "@/lib/email-typo";
import { TERMS_REQUIRED_TEXT, TermsConsent, isTermsRequired } from "@/components/account/terms-consent";
import { setConsent } from "@/lib/consent";
import { FlowHead } from "@/components/flow/flow-shell";
import { FlowProgress } from "@/components/flow/flow-progress";
import { MailButtons } from "@/components/flow/mail-buttons";

const API = API_BASE;

type Tab = "link" | "code";
type LinkStep = "email" | "details" | "code" | "sent";
type CodeStep = "email" | "code" | "done";

/** Funnel: the Google door was taken (the API then records magic_link_opened
 *  when its hand-off token is redeemed). Flushed now: the page is leaving. */
function googleClicked(where: "signup" | "login"): void {
  trackWebEvent("signup_google_clicked", { where });
  // On the sign-up card the Google button starts a sign-up: Meta Lead and the
  // cookieless signup_click, once per page load each (24 Nov 2026).
  if (where === "signup") {
    trackSignupLead("google");
    markSignupIntent();
  }
  flushWebEvents();
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
      <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
    </svg>
  );
}

function GoogleButton({ where }: { where: "signup" | "login" }) {
  return (
    <a
      href={`${API}/auth/google`}
      onClick={(e) => { googleClicked(where); goToGoogleSignIn(e, API); }}
      className="cf-flow-btn cf-flow-btn-quiet"
    >
      <GoogleIcon />
      Continue with Google
    </a>
  );
}

/** "Did you mean name@gmail.com?" under an email box (27 Oct 2026). A typo'd
 * domain sends the code or link nowhere. Suggests only; never changes what was typed. */
function EmailSuggestion({ value, onAccept }: { value: string; onAccept: (v: string) => void }) {
  const suggestion = suggestEmail(value);
  if (!suggestion) return null;
  return (
    <p className="cf-flow-hint" role="status">
      Did you mean{" "}
      <button type="button" onClick={() => onAccept(suggestion)} className="break-all font-medium text-ink underline underline-offset-2">
        {suggestion}
      </button>
      ?
    </p>
  );
}

function ErrorLine({ msg }: { msg: string }) {
  return <p role="alert" className="cf-flow-error break-words">{msg}</p>;
}

/** The terms, as one line under the button (owner, 30 Dec 2026). Pressing the
 *  button is the acceptance; the request carries accept_terms: true, as the
 *  Google door always has. */
function TermsNotice({ signin = false }: { signin?: boolean }) {
  return (
    <p className="cf-flow-legal">
      By continuing{signin ? " with Google or email" : ""} you agree to the{" "}
      <a href="/terms-of-service">Terms of Service</a> and{" "}
      <a href="/fair-use-policy">Fair Use Policy</a>. Our{" "}
      <a href="/privacy-policy#meta">Privacy Policy</a> covers ad measurement with Meta.
    </p>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
/**
 * `variant` is the only difference between /login and /signup. The auth
 * mechanics are identical (one magic link creates an account or signs one in)
 * but the two URLs meet different people. /login is for someone who already has
 * an account. /signup is where paid traffic lands, and telling a stranger to
 * "Sign in" to a brand they met ten seconds ago in an ad is how 161 landing
 * page views produced zero signups on 19 Sep 2026. Same form, honest headline.
 *
 * SIGN-UP IS EMAIL, MOBILE, CODE, PAY (owner, 30 Dec 2026). The first screen
 * asks for the email only; the second for the mobile only. The country comes
 * from the dial code (lib/validation.ts countryFromDial), the terms are a
 * notice under the button, the name and studio wait for the profile, and an
 * Indian consumer's GST state defaults to Karnataka on the server. A
 * GST-registered business opens its three fields with one quiet link.
 */
export default function LoginForm({
  variant = "signin",
  offer,
}: {
  variant?: "signin" | "start";
  /** One line under the headline, from the live rate card. */
  offer?: string;
}) {
  const isStart = variant === "start";
  // When opened from Coreframe Cloud Connect (?source=connect), default to "code" tab.
  // Magic-link emails open in the system browser and can't complete inside the app.
  const [tab, setTab] = useState<Tab>("link");
  const [error, setError] = useState("");

  // ALREADY SIGNED IN AND LOOKING AT A SIGN-IN FORM. Not a silent redirect:
  // someone may be here deliberately to use a different account, so a line
  // offers the way on AND the way to switch.
  const [signedInAs, setSignedInAs] = useState<string | null>(null);
  // Where "Continue" goes for someone already signed in who arrived with ?next=.
  const [signedInNext, setSignedInNext] = useState<string | null>(null);
  // A one-line note from where they came from: signed out everywhere, or a
  // Google sign-in we refused (security review 17 Oct 2026).
  const [arrivalNote, setArrivalNote] = useState<string | null>(null);

  // ── Email Link state ────────────────────────────────────────────────────────
  const [linkStep, setLinkStep] = useState<LinkStep>("email");
  const [linkEmail, setLinkEmail] = useState("");
  const [linkOrg, setLinkOrg] = useState("");
  const [linkPhone, setLinkPhone] = useState("");
  // Country list comes from the API so the picker and the server's validator
  // are one table; COUNTRIES is the offline fallback.
  const [countries, setCountries] = useState<Country[]>(COUNTRIES);
  const [phoneCountry, setPhoneCountry] = useState<Country>(INDIA);
  // The customer picked a code themselves: the connection's country no longer moves it.
  const dialTouched = useRef(false);
  const [homeState, setHomeState] = useState("");
  const [gstStates, setGstStates] = useState<GstState[]>([]);
  // Individual by default. "Signing up as a GST-registered business?" opens
  // the business fields and makes this b2b; closing them makes it b2c again.
  const [linkAccountType, setLinkAccountType] = useState<"b2c" | "b2b">("b2c");
  const [linkGstin, setLinkGstin] = useState("");
  // Cloudflare's country for this connection: the first dial code shown, the
  // tie-break for shared codes, and the "Are you in India?" check below.
  const [ipCountry, setIpCountry] = useState<string | null>(null);
  const [askIndia, setAskIndia] = useState(false);
  // A ref, not state: the "Continue in US dollars" button sets it and submits in the same click.
  const indiaConfirmed = useRef(false);
  const [linkLoading, setLinkLoading] = useState(false);
  // Pay first, confirm the email later (owner, 30 Dec 2026): the code goes to
  // the mobile as soon as it is submitted, and a right code signs them in.
  const [phoneSentTo, setPhoneSentTo] = useState("");
  const [phoneChannel, setPhoneChannel] = useState<"whatsapp" | "sms">("whatsapp");
  const [phoneCode, setPhoneCode] = useState("");
  const [phoneBusy, setPhoneBusy] = useState(false);
  const [resendNote, setResendNote] = useState("");
  // The address already had an account: it got the email sign-in link instead.
  const [hadAccount, setHadAccount] = useState(false);

  // The country is read from the mobile's dial code, never asked.
  const homeCountry = countryFromDial(phoneCountry, ipCountry, countries);
  const isB2b = linkAccountType === "b2b";

  // ── Email Code state (/login only) ──────────────────────────────────────────
  const [codeStep, setCodeStep] = useState<CodeStep>("email");
  const [codeEmail, setCodeEmail] = useState("");
  const [codeValue, setCodeValue] = useState("");
  const [codeLoading, setCodeLoading] = useState(false);
  // The code door creates an account too; the API answers 409 terms_required
  // for a NEW address, and only then are the boxes shown.
  const [codeNeedsTerms, setCodeNeedsTerms] = useState(false);
  const [termsOk, setTermsOk] = useState(false);
  const [waOffers, setWaOffers] = useState(false);
  const [measureOk, setMeasureOk] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("source") === "connect") setTab("code");
    if (params.get("signed_out") === "everywhere") {
      setArrivalNote("You're signed out on every device. Sign in again to continue.");
    } else if (params.get("error") === "google_unverified") {
      setArrivalNote(
        "Google hasn't verified that email address, so we can't sign you in with it. Use your email below instead.",
      );
    } else if (params.get("error") === "region_unavailable") {
      // The Google callback refused a country we do not serve (4 Dec 2026).
      setArrivalNote(REGION_UNAVAILABLE_TEXT);
    }
    // A new account finishes on /auth/magic or /verify, not here, so the
    // `next` it was sent with is kept for those pages (lib/return-path.ts).
    rememberReturnPath(params.get("next") ?? planReturnPath(params));
    try {
      if (isSignedIn() || localStorage.getItem("cf_customer_token")) {
        const raw = localStorage.getItem("cf_customer_user");
        const u = raw ? (JSON.parse(raw) as { email?: string }) : null;
        setSignedInAs(u?.email ?? "your account");
        setSignedInNext(safeReturnPath(params.get("next")) ?? planReturnPath(params));
        // THE CODE HAS ALREADY BEEN SPENT. Coming back here after a successful
        // sign-in (Back from /verify, or the bfcache) must not show the spent
        // code step again. Wind the form back to the start.
        setCodeStep("email");
        setCodeValue("");
        setLinkStep("email");
        setError("");
      }
    } catch {
      // A corrupt or blocked localStorage is not a reason to fail the page.
    }
    // The first dial code is the connection's country (India when unknown).
    Promise.all([fetchCountries(API), fetchIpCountry(API)]).then(([list, ip]) => {
      setCountries(list);
      setIpCountry(ip);
      if (!dialTouched.current) setPhoneCountry(defaultDialCountry(ip, list));
    });
    fetchIndianGstStates(API).then(setGstStates);
  }, []);

  // Safari and Chrome restore this page from the back/forward cache without
  // re-running effects, so the check above never fires on the exact navigation
  // that needed it (Back out of /verify). pageshow does.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      try {
        if (isSignedIn()) window.location.reload();
      } catch {
        // storage blocked; nothing to restore from
      }
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  // A team invite links to /signup#invite=<opaque token> (review M11, 21 Oct
  // 2026). The token is in the FRAGMENT, which browsers never send to a server;
  // it is removed from the address bar at once and swapped for the address
  // over a POST, so both email fields are pre-filled with the invited address.
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const token = hash.get("invite")?.trim() ?? "";
    const query = new URLSearchParams(window.location.search);
    if (token || query.has("email")) {
      query.delete("email");
      const rest = query.toString();
      try {
        window.history.replaceState(null, "", window.location.pathname + (rest ? `?${rest}` : ""));
      } catch {
        /* the token is still used; only the cleanup failed */
      }
    }
    if (!token || token.length > 128 || !/^[A-Za-z0-9_-]+$/.test(token)) return;
    let cancelled = false;
    fetch(`${API}/team-invites/preview`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { email?: string } | null) => {
        const invited = (data?.email ?? "").trim();
        if (cancelled || !invited || invited.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(invited)) return;
        setLinkEmail(invited);
        setCodeEmail(invited);
      })
      .catch(() => {
        /* no pre-fill; the person can still type their address */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function storeAndRedirect(data: { access_token?: string; user: unknown }) {
    // The session is the HttpOnly cookie the API just set (lib/session.ts).
    rememberUser(data.user);
    const params = new URLSearchParams(window.location.search);
    const next = safeReturnPath(params.get("next")) ?? planReturnPath(params) ?? peekReturnPath();
    // pending_approval: email or mobile is unconfirmed; /verify asks for exactly that.
    const user = data.user as { status?: string } | null;
    if (user?.status === "pending_approval") {
      rememberReturnPath(next);
      window.location.href = "/verify";
      return;
    }
    clearReturnPath();
    void goAfterSignIn(next ?? "/my-activity");
  }

  function switchTab(t: Tab) {
    // One email box to the customer: carry the address across (only into an empty one).
    if (t === "code" && !codeEmail.trim() && linkEmail.trim()) setCodeEmail(linkEmail.trim());
    if (t === "link" && !linkEmail.trim() && codeEmail.trim()) setLinkEmail(codeEmail.trim());
    setTab(t);
    setError("");
  }

  // ── Email Link handlers ─────────────────────────────────────────────────────

  async function handleLinkEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!linkEmail.trim()) return setError("Enter your email address.");
    if (!looksLikeEmail(linkEmail)) return setError("Enter a full email address, like name@gmail.com.");
    if (isStart) {
      // Security scan 8 Dec 2026 (F3): the API no longer says whether an address has an
      // account, so /signup asks for the mobile straight away. If the address already has
      // an account, the API ignores it and sends a sign-in link instead.
      markSignupIntent();
      trackWebEvent("signup_email_submitted", { door: "link", step: "email" });
      trackSignupLead("email");
      setLinkStep("details");
      return;
    }
    setLinkLoading(true);
    try {
      const res = await fetch(`${API}/auth/request-magic-link`, {
        method: "POST",
        // Keep the API's link-binding cookie: only this browser then skips the
        // "Sign in as ...?" click on /auth/magic (audit run-3, 29 Dec 2026, #5).
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: linkEmail.trim() }),
      });
      const data = await res.json().catch(() => null);
      if (res.status === 422 && typeof data?.detail === "string" && data.detail.includes("full_name")) {
        // Server says new user: ask for the mobile.
        trackWebEvent("signup_email_submitted", { door: "link", step: "email" });
        trackSignupLead("email");
        markSignupIntent();
        setLinkStep("details");
        return;
      }
      if (!res.ok) throw new Error(apiErrorText(res.status, data));
      setLinkStep("sent");
    } catch (err: unknown) {
      setError(caughtErrorText(err, "Something went wrong."));
    } finally {
      setLinkLoading(false);
    }
  }

  async function handleLinkDetailsSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    // Length rules per country, and India's mobile-prefix rule, live in
    // lib/validation.ts alongside the server's copy.
    const phoneCheck = validatePhone(linkPhone, phoneCountry);
    if (!phoneCheck.ok) return setError(phoneCheck.error);
    // An Indian (+91) number from a connection elsewhere: the account will be in
    // US dollars (owner, 25 Dec 2026). Said once, never a block.
    if (homeCountry.iso === "IN" && ipCountry && ipCountry !== "IN" && !indiaConfirmed.current) {
      setAskIndia(true);
      return;
    }
    setAskIndia(false);

    if (isB2b) {
      if (!linkOrg.trim()) return setError("Enter the registered business name.");
      const gstinCheck = validateGstin(linkGstin);
      if (!gstinCheck.ok) return setError(gstinCheck.error);
      if (homeCountry.iso === "IN" && !homeState) {
        return setError("Select your state. It sets the GST on your invoices.");
      }
    }
    setLinkLoading(true);
    try {
      // Keeps the API's link-binding cookie: the code only works in this browser.
      const res = await fetch(`${API}/auth/phone-signup/start`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: linkEmail.trim(),
          // Not asked at sign-up (owner, 30 Dec 2026). The server names the
          // studio for an individual; a business sends its registered name.
          full_name: null,
          org_name: isB2b ? linkOrg.trim() : null,
          phone: phoneCheck.value,
          phone_country_code: phoneCountry.dial_code,
          customer_type: linkAccountType,
          // ISO-3166 alpha-2 from the dial code; the GST state for India only.
          country_code: homeCountry.iso,
          // India individuals: Karnataka (29) by default, never asked.
          state_code: homeCountry.iso === "IN" ? (isB2b ? homeState : "29") : undefined,
          gstin: isB2b ? linkGstin.trim().toUpperCase() : undefined,
          // Where they came from, captured on their first landing and frozen
          // since. Sent only on the call that CREATES the account.
          attribution: readAttribution() ?? undefined,
          // The notice under the button is the acceptance (see TermsNotice).
          accept_terms: true,
          // Offers on WhatsApp are not asked at sign-up.
          whatsapp_marketing_opt_in: false,
        }),
      });
      const data = await res.json().catch(() => null);
      if (isTermsRequired(data)) throw new Error(TERMS_REQUIRED_TEXT);
      if (!res.ok) throw new Error(apiErrorText(res.status, data));
      // NOT a conversion yet: no account exists until the code is right.
      markPendingSignup(linkEmail);
      trackWebEvent("signup_email_submitted", { door: "phone", step: "details" });
      if (data?.next === "code") {
        setPhoneSentTo(typeof data.phone_number === "string" ? data.phone_number : phoneCheck.value);
        setPhoneChannel(data.channel === "sms" ? "sms" : "whatsapp");
        setPhoneCode("");
        setResendNote("");
        setLinkStep("code");
      } else {
        // An address that already has an account is never signed in by phone:
        // the API mailed today's sign-in link instead.
        setHadAccount(true);
        setLinkStep("sent");
      }
    } catch (err: unknown) {
      setError(caughtErrorText(err, "Something went wrong."));
    } finally {
      setLinkLoading(false);
    }
  }

  // ── Phone code (sign-up) ────────────────────────────────────────────────────

  async function verifyPhoneCode(code: string) {
    if (phoneBusy) return;
    setError("");
    if (!/^\d{6}$/.test(code)) return setError("Enter the 6-digit code.");
    setPhoneBusy(true);
    try {
      const res = await fetch(`${API}/auth/phone-signup/verify`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", ...SESSION_MODE_HEADERS },
        body: JSON.stringify({ email: linkEmail.trim(), code }),
      });
      const data = await res.json().catch(() => null);
      if (res.status === 409 && data?.code === "email_has_account") {
        setHadAccount(true);
        setLinkStep("sent");
        return;
      }
      if (!res.ok) throw new Error(apiErrorText(res.status, data));
      rememberUser(data.user);
      trackSignupIfNew(data, "phone_code");
      clearReturnPath();
      // Straight to paying (the top-up opens on My Activity).
      void goAfterSignIn("/my-activity?topup=first");
    } catch (err: unknown) {
      setError(caughtErrorText(err, "That code didn't work. Try again."));
      setPhoneBusy(false);
    }
  }

  async function resendPhoneCode(channel: "whatsapp" | "sms") {
    setError("");
    setResendNote("");
    try {
      const res = await fetch(`${API}/auth/phone-signup/resend`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: linkEmail.trim(), channel }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(apiErrorText(res.status, data));
      const used = data?.channel === "sms" ? "sms" : "whatsapp";
      setPhoneChannel(used);
      setPhoneCode("");
      setResendNote(used === "sms" ? "New code sent by text message." : "New code sent on WhatsApp.");
    } catch (err: unknown) {
      setError(caughtErrorText(err, "Couldn't send a new code. Try again in a minute."));
    }
  }

  // ── Email Code handlers (/login) ────────────────────────────────────────────

  async function handleCodeEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!codeEmail.trim()) return setError("Enter your email address.");
    if (!looksLikeEmail(codeEmail)) return setError("Enter a full email address, like name@gmail.com.");
    setCodeLoading(true);
    try {
      const res = await fetch(`${API}/auth/request-login-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: codeEmail.trim(),
          attribution: readAttribution() ?? undefined,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(apiErrorText(res.status, data));
      }
      trackWebEvent("signup_email_submitted", { door: "code", step: "email" });
      setCodeStep("code");
    } catch (err: unknown) {
      setError(caughtErrorText(err, "Something went wrong."));
    } finally {
      setCodeLoading(false);
    }
  }

  async function handleCodeVerify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!/^\d{6}$/.test(codeValue.trim())) return setError("Enter the 6-digit code from your email.");
    if (codeNeedsTerms && termsOk && measureOk) setConsent("granted");
    setCodeLoading(true);
    try {
      const res = await fetch(`${API}/auth/verify-login-code`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", ...SESSION_MODE_HEADERS },
        body: JSON.stringify({
          email: codeEmail.trim(),
          code: codeValue.trim(),
          accept_terms: codeNeedsTerms && termsOk,
          whatsapp_marketing_opt_in: codeNeedsTerms ? waOffers : undefined,
        }),
      });
      const data = await res.json().catch(() => null);
      if (isTermsRequired(data)) {
        setCodeNeedsTerms(true);
        throw new Error("This creates a new account. " + TERMS_REQUIRED_TEXT);
      }
      if (!res.ok) throw new Error(apiErrorText(res.status, data));
      trackSignupIfNew(data, "email_code");
      storeAndRedirect(data);
    } catch (err: unknown) {
      setError(caughtErrorText(err, "Invalid or expired code."));
    } finally {
      setCodeLoading(false);
    }
  }

  const back = (onClick: () => void, label = "Use a different email") => (
    <button type="button" onClick={onClick} className="cf-flow-link -ml-px">
      <span aria-hidden className="mr-1.5 inline-block">←</span>
      {label}
    </button>
  );

  const otpCls =
    "h-14 rounded-[12px] border-[oklch(17.74%_0.0044_264.46/0.22)] bg-paper text-[26px] md:text-[26px] font-medium tracking-[0.42em] focus-visible:border-ink focus-visible:ring-4 focus-visible:ring-ink/10";

  // ── The screens ─────────────────────────────────────────────────────────────

  const signedInLine = signedInAs && (
    <div className="mb-8 border-b border-[var(--flow-line)] pb-6">
      <p className="text-[14px] leading-5 text-ink-2">
        You&apos;re signed in as <span className="font-medium break-all text-ink">{signedInAs}</span>.
      </p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <a
          href={signedInNext ?? "/verify"}
          onClick={(e) => {
            // Back to the CFD job page that sent them: set the cookie for this session first.
            if (signedInNext && /^https?:\/\//.test(signedInNext)) {
              e.preventDefault();
              void goAfterSignIn(signedInNext);
            }
          }}
          className="cf-flow-btn"
        >
          Continue
        </a>
        <button
          type="button"
          onClick={() => {
            void adoptLegacyToken().then(() => signOutThisSession());
            try {
              localStorage.removeItem("cf_customer_token");
              localStorage.removeItem("cf_customer_user");
            } catch {
              // Nothing to clear, or storage is blocked.
            }
            setSignedInAs(null);
          }}
          className="cf-flow-btn cf-flow-btn-quiet"
        >
          Use another account
        </button>
      </div>
    </div>
  );

  // Step 1 of sign-up, and the sign-in link form: the email only.
  const emailForm = (
    <form onSubmit={handleLinkEmailSubmit} noValidate>
      <label htmlFor="cf-email" className="cf-flow-label">Email</label>
      <input
        id="cf-email"
        type="email"
        value={linkEmail}
        onChange={(e) => {
          setLinkEmail(e.target.value);
          setError("");
          // Sign-up form started (typing, not the autofocus): Meta Lead, once.
          if (isStart) trackSignupLead("email");
        }}
        className="cf-flow-input"
        placeholder="you@studio.com"
        autoComplete="email"
        autoFocus
        required
      />
      <EmailSuggestion value={linkEmail} onAccept={(v) => { setLinkEmail(v); setError(""); }} />
      {error && <ErrorLine msg={error} />}
      <button type="submit" disabled={linkLoading} aria-busy={linkLoading || undefined} className="cf-flow-btn mt-5">
        {linkLoading ? "Checking" : isStart ? "Continue" : "Email me a sign-in link"}
      </button>
    </form>
  );

  // Step 2: the mobile only. Business fields behind one quiet link.
  const dialLabel = `+${phoneCountry.dial_code}`;
  const detailsForm = (
    <form onSubmit={handleLinkDetailsSubmit} noValidate>
      <label htmlFor="cf-phone" className="cf-flow-label">Mobile number</label>
      <div className="cf-flow-field" data-invalid={error && !isB2b ? "" : undefined}>
        <span className="cf-flow-dial">
          <small>{phoneCountry.iso}</small>
          <span className="text-[16px]">{dialLabel}</span>
          <svg aria-hidden width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-ink-3">
            <path d="M3 4.5 6 7.5 9 4.5" />
          </svg>
          <select
            value={phoneCountry.iso}
            onChange={(e) => {
              const next = countries.find((c) => c.iso === e.target.value);
              if (next) {
                dialTouched.current = true;
                setPhoneCountry(next);
              }
              setAskIndia(false);
              setError("");
            }}
            aria-label={`Country code, ${phoneCountry.country} ${dialLabel}`}
          >
            {countries.map((c) => (
              // Options carry their own colours: Chrome on Windows paints the
              // native dropdown with the system background.
              <option key={c.iso} value={c.iso} className="bg-paper text-ink">
                {c.country} +{c.dial_code}
              </option>
            ))}
          </select>
        </span>
        <input
          id="cf-phone"
          type="tel"
          inputMode="numeric"
          value={linkPhone}
          onChange={(e) => { setLinkPhone(e.target.value); setError(""); setAskIndia(false); }}
          placeholder={phoneCountry.dial_code === "91" ? "98765 43210" : "Mobile number"}
          autoComplete="tel-national"
          autoFocus
          required
        />
      </div>
      <p className="cf-flow-hint">We&apos;ll send a 6-digit code to confirm it.</p>

      {isB2b && (
        <div className="mt-6 grid gap-5 border-t border-[var(--flow-line)] pt-6">
          <div>
            <label htmlFor="cf-org" className="cf-flow-label">Registered business name</label>
            <input
              id="cf-org"
              value={linkOrg}
              onChange={(e) => { setLinkOrg(e.target.value); setError(""); }}
              className="cf-flow-input"
              placeholder="As on your GST certificate"
              autoComplete="organization"
            />
          </div>
          <div>
            <label htmlFor="cf-gstin" className="cf-flow-label">GSTIN</label>
            <input
              id="cf-gstin"
              value={linkGstin}
              onChange={(e) => { setLinkGstin(e.target.value.toUpperCase()); setError(""); }}
              className="cf-flow-input font-mono tracking-[0.06em]"
              placeholder="29AAICP2912R1ZR"
              maxLength={15}
              autoCapitalize="characters"
              spellCheck={false}
            />
            <p className="cf-flow-hint">We check it on the GST register.</p>
          </div>
          {homeCountry.iso === "IN" && (
            <div>
              <label htmlFor="cf-state" className="cf-flow-label">State</label>
              <select
                id="cf-state"
                value={homeState}
                onChange={(e) => { setHomeState(e.target.value); setError(""); }}
                className="cf-flow-input"
              >
                <option value="" className="bg-paper text-ink">Select your state</option>
                {gstStates.map((st) => (
                  <option key={st.code} value={st.code} className="bg-paper text-ink">{st.name}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {error && <ErrorLine msg={error} />}

      {askIndia && ipCountry ? (
        <div className="mt-5">
          <p className="cf-flow-note">{ipMismatchMessage(ipCountry)}</p>
          <button type="submit" onClick={() => { indiaConfirmed.current = true; }} className="cf-flow-btn mt-4">
            Continue in US dollars
          </button>
        </div>
      ) : (
        <button type="submit" disabled={linkLoading} aria-busy={linkLoading || undefined} className="cf-flow-btn mt-5">
          {linkLoading ? "Sending" : "Continue"}
        </button>
      )}
      <TermsNotice />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4">
        {back(() => { setLinkStep("email"); setError(""); setAskIndia(false); }, "Change email")}
        <button
          type="button"
          onClick={() => { setLinkAccountType(isB2b ? "b2c" : "b2b"); setError(""); }}
          aria-expanded={isB2b}
          className="cf-flow-link"
        >
          {isB2b ? "Sign up as an individual" : "Signing up as a GST-registered business?"}
        </button>
      </div>
    </form>
  );

  const sentScreen = (who: string, label: string, certain: boolean, minutes: number) => (
    <p className="cf-flow-sub">
      {certain ? (
        <>We sent a {label} to <strong className="break-all">{who}</strong>. It works for {minutes} minutes.</>
      ) : (
        <>If <strong className="break-all">{who}</strong> has an account, a {label} is on its way. It works for {minutes} minutes.</>
      )}
    </p>
  );

  // ══════════════════════════════════════════════════════════════════════════
  if (isStart) {
    const step = linkStep === "email" ? 1 : 2;
    const prettyPhone = phoneSentTo.replace(/^\+91(\d{5})(\d{5})$/, "+91 $1 $2");
    return (
      <div className="w-full">
        {signedInLine}
        {arrivalNote && <p role="status" className="cf-flow-note mb-6">{arrivalNote}</p>}
        {linkStep !== "sent" && <FlowProgress current={step} />}

        {linkStep === "email" && (
          <>
            <FlowHead title="Create your account" sub={offer ?? "Start with your email. No password."} />
            {/* Phones: Google first, one tap and no code to wait for (owner,
                30 Dec 2026). Desktop keeps the email field first. */}
            <div className="md:hidden">
              <GoogleButton where="signup" />
              <div className="cf-flow-or" role="separator">or</div>
            </div>
            {emailForm}
            <div className="hidden md:block">
              <div className="cf-flow-or" role="separator">or</div>
              <GoogleButton where="signup" />
            </div>
            <TermsNotice />
            <p className="mt-6 text-[14px] leading-5 text-ink-2">
              Have an account?{" "}
              <a href="/login" className="font-medium text-ink underline decoration-[var(--flow-line-strong)] underline-offset-4 hover:decoration-current">Sign in</a>
            </p>
          </>
        )}

        {linkStep === "details" && (
          <>
            <FlowHead
              title="Add your mobile"
              sub={<>For <strong className="break-all">{linkEmail}</strong>. Only for your sign-in code and session alerts. No calls, no spam.</>}
            />
            {detailsForm}
          </>
        )}

        {linkStep === "code" && (
          <form
            onSubmit={(e) => { e.preventDefault(); void verifyPhoneCode(phoneCode); }}
            noValidate
          >
            <FlowHead
              title="Enter the code"
              sub={<>We sent 6 digits {phoneChannel === "sms" ? "by text message" : "on WhatsApp"}. The code works for 10 minutes.</>}
            />
            <div className="flex items-center justify-between gap-3 border-y border-[var(--flow-line)] py-3">
              <span className="min-w-0">
                <span className="block text-[12px] leading-4 text-ink-3">Sent to</span>
                <span className="block text-[17px] leading-6 font-medium tabular-nums text-ink">{prettyPhone}</span>
              </span>
              <button type="button" onClick={() => { setLinkStep("details"); setError(""); }} className="cf-flow-link">Change</button>
            </div>
            <div className="mt-6">
              <label htmlFor="cf-phone-code" className="cf-flow-label">Code</label>
              <OtpInput
                id="cf-phone-code"
                value={phoneCode}
                onChange={(v) => {
                  setPhoneCode(v);
                  setError("");
                  // The sixth digit submits: no extra tap (autofill included).
                  if (v.length === 6) void verifyPhoneCode(v);
                }}
                autoFocus
                className={otpCls}
              />
            </div>
            {error && <ErrorLine msg={error} />}
            {resendNote && !error ? <p role="status" className="cf-flow-hint">{resendNote}</p> : null}
            <button type="submit" disabled={phoneBusy || phoneCode.length < 6} aria-busy={phoneBusy || undefined} className="cf-flow-btn mt-5">
              {phoneBusy ? "Checking" : "Continue to payment"}
            </button>
            <div className="mt-2 flex flex-wrap gap-x-5">
              <button type="button" onClick={() => void resendPhoneCode(phoneChannel)} className="cf-flow-link">Send a new code</button>
              <button type="button" onClick={() => void resendPhoneCode(phoneChannel === "sms" ? "whatsapp" : "sms")} className="cf-flow-link">
                {phoneChannel === "sms" ? "Send on WhatsApp instead" : "Send by SMS instead"}
              </button>
            </div>
          </form>
        )}

        {linkStep === "sent" && (
          <>
            {hadAccount ? <div className="h-6" /> : <FlowProgress current={2} />}
            <div aria-hidden className="mb-6 grid h-11 w-11 place-items-center rounded-full border border-[var(--flow-line-strong)] bg-paper">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="5" width="18" height="14" rx="2.5" />
                <path d="m4 7 8 6 8-6" />
              </svg>
            </div>
            <h1 className="cf-flow-title">Check your email</h1>
            {hadAccount ? (
              <p className="cf-flow-sub">
                <strong className="break-all">{linkEmail}</strong> already has an account, so we sent a sign-in link to it. It works for 15 minutes.
              </p>
            ) : (
              sentScreen(linkEmail, "link", true, 15)
            )}
            <MailButtons className="mt-6" />
            <p className="cf-flow-hint mt-5">Nothing in a minute? Check spam or promotions.</p>
            <div className="mt-2">{back(() => { setLinkStep("email"); setError(""); })}</div>
          </>
        )}
      </div>
    );
  }

  // ── /login ──────────────────────────────────────────────────────────────────
  return (
    <div className="w-full">
      {signedInLine}
      {arrivalNote && <p role="status" className="cf-flow-note mb-6">{arrivalNote}</p>}

      {tab === "link" && linkStep === "sent" ? (
        <>
          <h1 className="cf-flow-title">Check your email</h1>
          {sentScreen(linkEmail, "sign-in link", false, 15)}
          <MailButtons className="mt-6" />
          <p className="cf-flow-hint mt-4">
            No email after a few minutes? You may not have an account yet.{" "}
            <a href="/signup" className="font-medium text-ink underline underline-offset-2">Create one</a>
          </p>
          <div className="mt-2">{back(() => { setLinkStep("email"); setError(""); })}</div>
        </>
      ) : tab === "code" && codeStep === "code" ? (
        <form onSubmit={handleCodeVerify} noValidate>
          <h1 className="cf-flow-title">Enter the code</h1>
          {/* 10, not 15: OTP_EXPIRY_MINUTES is 10 on the server. */}
          {sentScreen(codeEmail, "6-digit code", true, 10)}
          <div className="mt-7">
            <label htmlFor="cf-login-code" className="cf-flow-label">Code</label>
            <OtpInput id="cf-login-code" value={codeValue} onChange={(v) => { setCodeValue(v); setError(""); }} autoFocus className={otpCls} />
          </div>
          {codeNeedsTerms && (
            <div className="mt-5">
              <TermsConsent
                idPrefix="code"
                terms={termsOk}
                onTerms={(v) => { setTermsOk(v); setError(""); }}
                offers={waOffers}
                onOffers={setWaOffers}
                measure={measureOk}
                onMeasure={setMeasureOk}
              />
            </div>
          )}
          {error && <ErrorLine msg={error} />}
          <button
            type="submit"
            disabled={codeLoading || codeValue.length < 6 || (codeNeedsTerms && !termsOk)}
            aria-busy={codeLoading || undefined}
            className="cf-flow-btn mt-5"
          >
            {codeLoading ? "Checking" : codeNeedsTerms ? "Create my account" : "Sign in"}
          </button>
          <div className="mt-2">{back(() => { setCodeStep("email"); setCodeValue(""); setError(""); })}</div>
        </form>
      ) : (
        <>
          <FlowHead title="Sign in" sub="We'll email you a link or a code. No password." />
          <GoogleButton where="login" />
          <div className="cf-flow-or" role="separator">or</div>
          {tab === "link" ? (
            emailForm
          ) : (
            <form onSubmit={handleCodeEmailSubmit} noValidate>
              <label htmlFor="cf-code-email" className="cf-flow-label">Email</label>
              <input
                id="cf-code-email"
                type="email"
                value={codeEmail}
                onChange={(e) => { setCodeEmail(e.target.value); setError(""); }}
                className="cf-flow-input"
                placeholder="you@studio.com"
                autoComplete="email"
                autoFocus
                required
              />
              <EmailSuggestion value={codeEmail} onAccept={(v) => { setCodeEmail(v); setError(""); }} />
              {error && <ErrorLine msg={error} />}
              <button type="submit" disabled={codeLoading} aria-busy={codeLoading || undefined} className="cf-flow-btn mt-5">
                {codeLoading ? "Sending" : "Email me a 6-digit code"}
              </button>
            </form>
          )}
          <button type="button" onClick={() => switchTab(tab === "link" ? "code" : "link")} className="cf-flow-link mt-2">
            {tab === "link" ? "Use a 6-digit code instead" : "Use a sign-in link instead"}
          </button>
          <TermsNotice signin />
          <p className="mt-6 text-[14px] leading-5 text-ink-2">
            New to Coreframe?{" "}
            <a href="/signup" className="font-medium text-ink underline decoration-[var(--flow-line-strong)] underline-offset-4 hover:decoration-current">Create an account</a>
          </p>
        </>
      )}
    </div>
  );
}
