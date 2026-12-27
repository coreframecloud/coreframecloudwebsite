"use client";

/**
 * Buy a ready-made plan straight from /pricing (owner, 21 Dec 2026: "buy in
 * place, no friction"; every click must work, repeat clicks included).
 *
 *   Not signed in: sign-up (new-account plans) or sign-in (passes), then back
 *     to /pricing?buy=<key>[&card=<slug>], where the purchase resumes by itself.
 *   Signed in: if the plan runs on more than one card and no card was chosen,
 *     a two-option GPU choice (each with its price) opens here; then the
 *     payment opens on /checkout (lib/plan-checkout.ts says why it is a strict
 *     page of its own). The full page load is deliberate: a client-side
 *     navigation would keep /pricing's lighter CSP for the payment.
 *
 * The provider also keeps the band's RTX 5070 / RTX 5080 switch and the passes
 * section's switch on the same card (useSharedCard).
 */

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { isSignedIn } from "@/lib/session";
import { rememberReturnPath } from "@/lib/return-path";
import { trackEvent } from "@/lib/analytics";
import { cleanCardSlug, cleanPlanKey, isNewAccountPlan, planCheckoutPath, planResumePath } from "@/lib/plan-checkout";
import { useExit } from "@/lib/use-exit";

export type ChoiceView = { name: string; options: { slug: string; label: string; detail: string; price: string }[] };

type Ctx = {
  buy: (key: string, card?: string | null) => void;
  cardIndex: number;
  setCardIndex: (n: number) => void;
};

const PlanBuyCtx = createContext<Ctx | null>(null);

/** Without a provider (My Activity): straight to the checkout page. */
function goBuy(key: string, card?: string | null) {
  if (!isSignedIn()) {
    const back = planResumePath(key, card);
    rememberReturnPath(back);
    window.location.assign(`${isNewAccountPlan(key) ? "/signup" : "/login"}?next=${encodeURIComponent(back)}`);
    return;
  }
  window.location.assign(planCheckoutPath(key, card));
}

export function usePlanBuy(): (key: string, card?: string | null) => void {
  return useContext(PlanBuyCtx)?.buy ?? goBuy;
}

/** The card both switches show; local state where there is no provider. */
export function useSharedCard(initial = 0): [number, (n: number) => void] {
  const ctx = useContext(PlanBuyCtx);
  const [local, setLocal] = useState(initial);
  return ctx ? [ctx.cardIndex, ctx.setCardIndex] : [local, setLocal];
}

export function PlanBuyProvider({
  children,
  cardSlugs,
  choices,
}: {
  children: React.ReactNode;
  /** The pass cards in the order both switches list them. */
  cardSlugs: string[];
  /** Plans that run on several cards and have no switch of their own (The Side Project). */
  choices: Record<string, ChoiceView>;
}) {
  const [cardIndex, setCardIndex] = useState(0);
  const [asking, setAsking] = useState<string | null>(null);

  const buy = useCallback(
    (key: string, card?: string | null) => {
      trackEvent("plan_buy_click", { location: `pricing_plan_${key}` });
      if (isSignedIn() && !card && (choices[key]?.options.length ?? 0) > 1) {
        setAsking(key);
        return;
      }
      setAsking(null);
      goBuy(key, card);
    },
    [choices],
  );

  // Back from sign-in with ?buy=: carry on, once, and clean the address so a reload does not repeat it.
  const resumed = useRef(false);
  useEffect(() => {
    if (resumed.current) return;
    resumed.current = true;
    const q = new URLSearchParams(window.location.search);
    const key = cleanPlanKey(q.get("buy"));
    if (!key) return;
    const card = cleanCardSlug(q.get("card"));
    q.delete("buy");
    q.delete("card");
    const rest = q.toString();
    window.history.replaceState(window.history.state, "", window.location.pathname + (rest ? `?${rest}` : "") + window.location.hash);
    const n = card ? cardSlugs.indexOf(card) : -1;
    queueMicrotask(() => {
      if (n >= 0) setCardIndex(n);
      if (isSignedIn()) buy(key, card);
    });
  }, [buy, cardSlugs]);

  return (
    <PlanBuyCtx.Provider value={{ buy, cardIndex, setCardIndex }}>
      {children}
      {asking && choices[asking] ? (
        <GpuChoice
          view={choices[asking]}
          preferSlug={cardSlugs[cardIndex]}
          onPick={(slug) => {
            const key = asking;
            setAsking(null);
            goBuy(key, slug);
          }}
          onClose={() => setAsking(null)}
        />
      ) : null}
    </PlanBuyCtx.Provider>
  );
}

/** "Which GPU?": two big choices, each with its hours and price. Picking one goes on to payment. */
export function GpuChoice({
  view,
  preferSlug,
  onPick,
  onClose: closeNow,
}: {
  view: ChoiceView;
  preferSlug?: string;
  onPick: (slug: string) => void;
  onClose: () => void;
}) {
  const first = useRef<HTMLButtonElement>(null);
  const { closing, requestClose: onClose } = useExit(closeNow);
  useEffect(() => {
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const preferred = view.options.findIndex((o) => o.slug === preferSlug);
  return (
    <div
      className="fixed inset-0 z-[1001] flex items-end justify-center bg-ink/40 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cf-gpu-choice-title"
      data-closing={closing || undefined}
      onClick={onClose}
      data-cf-section="gpu-choice"
    >
      <div className="w-full max-w-[460px] rounded-t-[24px] bg-paper p-5 shadow-2xl sm:rounded-[24px] sm:p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[13px] font-semibold text-ink-2">{view.name}</p>
            <h2 id="cf-gpu-choice-title" className="mt-0.5 font-heading text-[22px] leading-7 font-medium text-ink">
              Which GPU?
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="-mt-1 -mr-2 grid h-11 w-11 shrink-0 place-items-center text-ink-3 hover:text-ink">
            ✕
          </button>
        </div>
        <div className="mt-4 grid gap-3">
          {view.options.map((o, n) => (
            <button
              key={o.slug}
              ref={n === Math.max(0, preferred) ? first : undefined}
              type="button"
              data-cf-cta={`pricing_gpu_choice_${o.slug}`}
              onClick={() => onPick(o.slug)}
              className="cf-press group flex min-h-[64px] items-center justify-between gap-3 rounded-[16px] border border-rule-strong bg-paper px-4 py-3 text-left transition hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              <span className="min-w-0">
                <span className="block text-[16px] leading-6 font-semibold text-ink">{o.label}</span>
                <span className="block text-[13.5px] leading-5 text-ink-2">{o.detail}</span>
              </span>
              <span className="flex items-center gap-2 whitespace-nowrap">
                <span className="font-display text-[20px] font-bold tabular-nums text-ink">{o.price}</span>
                <span aria-hidden className="text-ink-3 transition-transform group-hover:translate-x-0.5">&rarr;</span>
              </span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-[13px] leading-5 text-ink-2">
          {new Set(view.options.map((o) => o.price)).size === 1 ? "Same price on each card. " : ""}Payment opens next.
        </p>
      </div>
    </div>
  );
}

/** A plan tile's Buy button (any server-rendered tile can carry it). */
export function PlanBuyButton({
  planKey,
  card,
  className,
  children,
  label,
  cta,
}: {
  planKey: string;
  card?: string | null;
  className: string;
  children: React.ReactNode;
  /** Accessible name, e.g. "Buy Studio on RTX 5080". */
  label: string;
  cta: string;
}) {
  const buy = usePlanBuy();
  return (
    <button type="button" className={className} aria-label={label} data-cf-cta={cta} onClick={() => buy(planKey, card)}>
      {children}
    </button>
  );
}
