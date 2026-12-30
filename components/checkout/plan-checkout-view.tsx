"use client";

/**
 * /checkout?buy=<plan>[&card=<slug>] (owner, 21 Dec 2026: buy in place from
 * /pricing). The plan's own fixed-price payment opens at once, over a short
 * summary of what is being bought; nothing else on the page.
 *
 * The plan, its price and whether the account may buy it are the API's
 * (GET /customer/gpu-extras, the account's currency, the read My Activity
 * uses); the order is lib/plan-checkout.ts's, paid through the same top-up
 * dialog as My Activity, and the API checks the price (expected price) and
 * the eligibility again. After payment: a success state here, a link to My
 * Activity, and no forced redirect. Closing the payment leaves a Pay button,
 * so a second try always works.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import TopUpDialog from "@/components/wallet/top-up-dialog";
import type { GpuExtras } from "@/components/my-activity/gpu-extras";
import { PlanBulletList } from "@/components/pricing/plan-bullet-list";
import { API_BASE } from "@/lib/api-base";
import { trackEvent } from "@/lib/analytics";
import { formatMoney, parseCurrency, type Currency } from "@/lib/money";
import { cleanCardSlug, cleanPlanKey, isNewAccountPlan, planCheckoutPath, resolvePlan, type PlanResolution } from "@/lib/plan-checkout";
import { rememberReturnPath } from "@/lib/return-path";
import { apiFetch, cachedUser, isSignedIn } from "@/lib/session";

type Wallet = { country_code?: string | null; wallet_currency?: string | null };

type State =
  | { kind: "loading" }
  | { kind: "nokey" }
  | { kind: "signin"; here: string; newAccount: boolean }
  | { kind: "failed" }
  | { kind: "ready"; key: string; card: string | null; extras: GpuExtras; wallet: Wallet | null };

const link = "inline-flex min-h-11 items-center justify-center rounded-full px-5 text-[15px] font-semibold whitespace-nowrap transition hover:brightness-95";

export default function PlanCheckoutView() {
  const [state, setState] = useState<State>({ kind: "loading" });
  // The payment opens by itself once the plan is known (the visitor already clicked Buy);
  // closing it leaves the Pay button, which opens it again.
  const [dismissed, setDismissed] = useState(false);
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    let live = true;
    const q = new URLSearchParams(window.location.search);
    const key = cleanPlanKey(q.get("buy"));
    const card = cleanCardSlug(q.get("card"));
    (async () => {
      if (!key) return live && setState({ kind: "nokey" });
      const here = planCheckoutPath(key, card);
      if (!isSignedIn()) {
        rememberReturnPath(here);
        return live && setState({ kind: "signin", here, newAccount: isNewAccountPlan(key) });
      }
      try {
        const [er, wr] = await Promise.all([
          apiFetch(`${API_BASE}/customer/gpu-extras`, { cache: "no-store" }),
          apiFetch(`${API_BASE}/me/wallet`, { cache: "no-store" }).catch(() => null),
        ]);
        if (er.status === 401) {
          rememberReturnPath(here);
          return live && setState({ kind: "signin", here, newAccount: isNewAccountPlan(key) });
        }
        const extras = er.ok ? ((await er.json()) as GpuExtras | null) : null;
        const wallet = wr && wr.ok ? ((await wr.json()) as Wallet | null) : null;
        if (!live) return;
        if (!extras || typeof extras !== "object") return setState({ kind: "failed" });
        setState({ kind: "ready", key, card, extras, wallet });
      } catch {
        if (live) setState({ kind: "failed" });
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  const resolved: PlanResolution | null = state.kind === "ready" ? resolvePlan(state.extras, state.key, state.card) : null;
  const plan = resolved?.kind === "order" ? resolved.plan : null;
  const currency: Currency = (state.kind === "ready" && parseCurrency(state.extras.currency)) || "INR";

  const open = Boolean(plan) && !dismissed;
  const planKey = plan?.key ?? null;
  const planPrice = plan?.order.price ?? null;
  useEffect(() => {
    if (planKey && planPrice != null) trackEvent("begin_checkout", { value: planPrice, currency, location: `checkout_${planKey}` });
  }, [planKey, planPrice, currency]);

  const chooseCard = (slug: string) => {
    if (state.kind !== "ready") return;
    window.history.replaceState(window.history.state, "", planCheckoutPath(state.key, slug));
    setState({ ...state, card: slug });
  };

  const user = cachedUser();
  return (
    <main className="flex min-h-[70vh] w-full items-start justify-center overflow-x-hidden px-4 py-10 sm:items-center sm:py-16">
      <div className="cf-glass mx-auto w-full max-w-[480px] p-5 sm:p-7">
        {state.kind === "loading" ? (
          <p className="text-center text-[15px] leading-7 text-ink-2" role="status">
            Opening your checkout…
          </p>
        ) : state.kind === "nokey" ? (
          <Message title="Pick a plan first" text="Choose a ready-made plan on the pricing page." />
        ) : state.kind === "signin" ? (
          <>
            <h1 className="font-heading text-[24px] leading-8 font-medium text-ink">
              {state.newAccount ? "Create your account to continue" : "Sign in to continue"}
            </h1>
            <p className="mt-2 text-[15px] leading-6 text-ink-2">We bring you straight back here to pay.</p>
            <div className="mt-5 grid gap-2">
              <Link href={`/signup?next=${encodeURIComponent(state.here)}`} className={`${link} bg-ink text-white`}>
                Create account
              </Link>
              <Link href={`/login?next=${encodeURIComponent(state.here)}`} className={`${link} border border-rule-strong text-ink`}>
                Sign in
              </Link>
            </div>
          </>
        ) : state.kind === "failed" ? (
          <Message title="We could not open this checkout" text="Please try again in a moment, or buy from My Activity." activity />
        ) : resolved?.kind === "unavailable" ? (
          <Message title="Not available for this account" text={resolved.message} activity />
        ) : resolved?.kind === "choose" ? (
          <>
            <p className="text-[13px] font-semibold text-ink-2">{resolved.name}</p>
            <h1 className="mt-0.5 font-heading text-[24px] leading-8 font-medium text-ink">Which GPU?</h1>
            <div className="mt-4 grid gap-3">
              {resolved.choices.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  data-cf-cta={`checkout_gpu_choice_${c.slug}`}
                  onClick={() => chooseCard(c.slug)}
                  className="cf-press flex min-h-[64px] items-center justify-between gap-3 rounded-[16px] border border-rule-strong bg-paper px-4 py-3 text-left transition hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
                >
                  <span className="min-w-0">
                    <span className="block text-[16px] leading-6 font-semibold text-ink">{c.label}</span>
                    <span className="block text-[13.5px] leading-5 text-ink-2">{c.detail}</span>
                  </span>
                  <span className="font-heading text-[20px] font-bold whitespace-nowrap tabular-nums text-ink">{formatMoney(c.price, currency)}</span>
                </button>
              ))}
            </div>
          </>
        ) : plan ? (
          paid ? (
            <div role="status">
              <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-full bg-tint-mint text-[#1f7a70]">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </span>
              <h1 className="mt-4 font-heading text-[24px] leading-8 font-medium text-ink">{plan.ready}</h1>
              <p className="mt-2 text-[15px] leading-6 text-ink-2">Open Coreframe Cloud Connect to start. The invoice is in My Activity.</p>
              <div className="mt-5 grid gap-2">
                <Link href="/my-activity" className={`${link} bg-ink text-white`}>
                  Go to My Activity
                </Link>
                <Link href="/download" className={`${link} border border-rule-strong text-ink`}>
                  Download Connect
                </Link>
              </div>
            </div>
          ) : (
            <>
              <p className="text-[13px] font-semibold text-ink-2">Checkout</p>
              <h1 className="mt-0.5 font-heading text-[26px] leading-8 font-medium text-ink">{plan.name}</h1>
              <PlanBulletList bullets={plan.bullets} className="mt-4" />
              <div className="mt-5 flex items-center justify-between gap-3 border-t border-rule pt-4">
                <span className="font-heading text-[28px] leading-none font-bold tabular-nums text-ink">{formatMoney(plan.order.price, currency)}</span>
                <button type="button" onClick={() => setDismissed(false)} data-cf-cta={`checkout_pay_${plan.key}`} className={`${link} cf-press bg-hl text-hl-ink`}>
                  Pay {formatMoney(plan.order.price, currency)}
                </button>
              </div>
              <p className="mt-2 text-[13px] leading-5 text-ink-2">One payment, {currency === "USD" ? "no GST" : "GST included"}.</p>
              <Link href="/pricing" className="mt-4 inline-flex min-h-11 items-center text-[14px] font-medium text-ink-2 underline decoration-rule-strong underline-offset-4 hover:text-ink">
                Back to pricing
              </Link>
            </>
          )
        ) : null}
      </div>

      {plan ? (
        <TopUpDialog
          open={open}
          onClose={() => setDismissed(true)}
          onCredited={() => setPaid(true)}
          user={user ? { full_name: user.full_name, email: user.email, id: user.id != null ? String(user.id) : undefined, phone_number: typeof user.phone_number === "string" ? user.phone_number : null } : null}
          defaultCountry={state.kind === "ready" ? state.wallet?.country_code ?? null : null}
          walletCurrency={state.kind === "ready" ? state.wallet?.wallet_currency ?? null : null}
          checkout="fixed"
          presetAmount={plan.order.price}
          pack={plan.order}
          next={{ label: "Go to My Activity", text: `${plan.ready} Open Coreframe Cloud Connect to start.`, href: "/my-activity" }}
        />
      ) : null}
    </main>
  );
}

function Message({ title, text, activity = false }: { title: string; text: string; activity?: boolean }) {
  return (
    <>
      <h1 className="font-heading text-[24px] leading-8 font-medium text-ink">{title}</h1>
      <p className="mt-2 text-[15px] leading-6 text-ink-2">{text}</p>
      <div className="mt-5 grid gap-2">
        <Link href="/pricing" className={`${link} bg-ink text-white`}>
          Back to pricing
        </Link>
        {activity ? (
          <Link href="/my-activity" className={`${link} border border-rule-strong text-ink`}>
            Go to My Activity
          </Link>
        ) : null}
      </div>
    </>
  );
}
