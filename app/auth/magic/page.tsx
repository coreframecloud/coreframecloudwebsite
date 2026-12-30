"use client";

import { takeReturnPath } from "@/lib/return-path";
import { forgetLinkRequest, takeLinkToken } from "@/lib/link-token";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Loader2 } from "lucide-react";
import { FlowHead, FlowShell } from "@/components/flow/flow-shell";
import { FlowProgress } from "@/components/flow/flow-progress";
import { Suspense } from "react";
import { trackSignupIfNew } from "@/lib/analytics";
import { API_BASE } from "@/lib/api-base";
import { goAfterSignIn } from "@/lib/session-cookie";
import { SESSION_MODE_HEADERS, rememberUser } from "@/lib/session";
import { apiErrorText } from "@/lib/api-error";

const API = API_BASE;

/**
 * The sign-in token arrives in the FRAGMENT, #t=... (security review
 * 17 Oct 2026): a fragment is never sent to a server, so it is not in Vercel's
 * or our access logs, nor in a Referer. Links emailed before that change carry
 * ?t=; both are read, once, and the URL is cleaned at once so the token does
 * not stay in the address bar or history, or reach an analytics tool.
 */
const noopSubscribe = () => () => {};

function MagicLinkVerifier() {
  // Read once, on the client, before anything else on the page runs.
  const [token] = useState<string | null>(() => takeLinkToken());
  // Rendered on the server without a token: decide only once in the browser.
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [fetchStatus, setStatus] = useState<"loading" | "confirm" | "success" | "error">("loading");
  // Security scan 8 Dec 2026 (F2, login CSRF): an emailed link is redeemed only after the
  // person confirms the account it signs into. Google's 60-second handoff goes straight on.
  const [account, setAccount] = useState<string>("");
  const [fetchError, setErrorMsg] = useState("");
  const missing = mounted && !token;
  const status = missing ? "error" : fetchStatus;
  const errorMsg = missing ? "Missing sign-in token. Please request a new link." : fetchError;

  // Fire EXACTLY once per token. useSearchParams() returns a fresh object on
  // some re-renders and React StrictMode invokes effects twice in development;
  // either one sends a second POST carrying a token the first call already
  // consumed. The server then answers "Invalid or already used sign-in link"
  // and that second response is what the user sees - even though their account
  // was created, they were signed in, and the welcome email is already on its
  // way. An error screen arriving just before the welcome email is the tell.
  const attempted = useRef<string | null>(null);

  function redeem(tok: string) {
    setStatus("loading");
    fetch(`${API}/auth/verify-magic-link`, {
      method: "POST",
      // Keep the HttpOnly cf_session cookie this sets on control (the CFD job
      // page signs in with nothing else). Google sign-in also ends here.
      credentials: "include",
      headers: { "Content-Type": "application/json", ...SESSION_MODE_HEADERS },
      body: JSON.stringify({ token: tok }),
    })
      .then((res) => res.json().catch(() => null).then((data) => ({ ok: res.ok, status: res.status, data })))
      .then(({ ok, status, data }) => {
        if (!ok) {
          setErrorMsg(typeof data?.detail === "string" || Array.isArray(data?.detail)
            ? apiErrorText(status, data)
            : "Invalid or expired link. Please request a new one.");
          setStatus("error");
          return;
        }
        // The session is the HttpOnly cookie the API just set; the response
        // carries no token (lib/session.ts). Only the user record is kept.
        rememberUser(data.user);
        // THE sign-up conversion. verify-magic-link is the call that creates
        // the account for a new email; this fires only when this browser asked
        // for that new account (or the API says is_new_user), once per account.
        // The API says exactly whether this link created the account. /signup now sends an
        // existing customer a sign-in link too (scan 8 Dec F3), so its "pending sign-up"
        // marker must not count that as a new sign-up.
        if (data?.is_new_user === false) {
          try { localStorage.removeItem("cf_pending_signup"); } catch { /* storage blocked */ }
        } else {
          trackSignupIfNew(data, "magic_link");
        }
        setStatus("success");
        // pending_approval now means only that the email or mobile is not
        // confirmed yet — /verify asks for that one step, then on to add funds.
        // Back to the page that sent them to sign up (lib/return-path.ts),
        // once there is nothing left to verify.
        const next = data.user?.status === "pending_approval" ? "/verify" : (takeReturnPath() ?? "/my-activity");
        setTimeout(() => {
          void goAfterSignIn(next);
        }, 1200);
      })
      .catch(() => {
        setErrorMsg("Something went wrong. Please try again.");
        setStatus("error");
      });
  }

  useEffect(() => {
    if (!token) return;
    if (attempted.current === token) return;
    attempted.current = token;

    fetch(`${API}/auth/magic-link-preview`, {
      method: "POST",
      // Sends the API's link-binding cookie: same_browser is true only for the
      // browser that asked for this link or finished Google sign-in (#4, #5).
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then((res) => res.json().catch(() => null).then((data) => ({ ok: res.ok, status: res.status, data })))
      .then(({ ok, status, data }) => {
        // Audit run-3 (29 Dec 2026): the API decides. same_browser (and google,
        // which needs it too) is true only when this browser holds the binding
        // cookie set when the link was requested. A look-alike masked address or
        // someone else's Google hand-off now always shows the confirm step.
        forgetLinkRequest();
        if (ok && (data?.same_browser === true || data?.google === true)) {
          redeem(token);
          return;
        }
        if (!ok && status === 400) {
          setErrorMsg(typeof data?.detail === "string" ? data.detail : "Invalid or expired link. Please request a new one.");
          setStatus("error");
          return;
        }
        setAccount(ok && typeof data?.email === "string" ? data.email : "");
        setStatus("confirm");
      })
      .catch(() => setStatus("confirm"));
  }, [token]);

  return (
    <div className="w-full" aria-live="polite">
      {status === "loading" && (
        <div className="flex items-center gap-3 pt-10 text-[15px] text-ink-2">
          <Loader2 className="h-4 w-4 animate-spin text-ink-3" />
          Signing you in
        </div>
      )}

      {status === "confirm" && token && (
        <>
          <FlowHead
            title="Continue to Coreframe"
            sub={account ? <>This link signs you in as <strong className="break-all">{account}</strong>.</> : "This link signs you in to the account it was sent to."}
          />
          <button type="button" onClick={() => redeem(token)} className="cf-flow-btn">
            Continue
          </button>
          <a href="/login" className="cf-flow-link mt-2">Not you? Request your own link</a>
        </>
      )}

      {status === "success" && (
        <>
          <FlowProgress current={2} />
          <FlowHead title="Email confirmed" sub="Next, a code to your mobile." />
          <div className="flex items-center gap-3 text-[14px] text-ink-3">
            <Loader2 className="h-4 w-4 animate-spin" />
            One moment
          </div>
        </>
      )}

      {status === "error" && (
        <>
          <FlowHead title="That link didn't work" sub={errorMsg} />
          <a href="/login" className="cf-flow-btn">Email me a new link</a>
        </>
      )}
    </div>
  );
}

export default function MagicLinkPage() {
  return (
    <FlowShell>
      <Suspense fallback={<Loader2 className="mt-10 h-4 w-4 animate-spin text-ink-3" />}>
        <MagicLinkVerifier />
      </Suspense>
    </FlowShell>
  );
}
