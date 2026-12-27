"use client";

import { Tick } from "@/components/ui/mark";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { cachedUser, isSignedIn } from "@/lib/session";
import { jsonBody, teamApi } from "@/lib/team";
import { createPortal } from "react-dom";
import { formatMoney, type Currency } from "@/lib/money";
import { trackEvent } from "@/lib/analytics";
import type { RateCardPlan, RateCardPlanClass } from "@/lib/rate-card";
import type { DiskOffer } from "@/lib/offer-ladder";
import { PlanCheckout, usePlanCheckout } from "@/components/enterprise/plan-checkout";
import { parseCurrency } from "@/lib/money";
import { chipClass } from "@/lib/ui-states";
import { useExit } from "@/lib/use-exit";

const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};

/**
 * "Configure" on a team plan card (owner, 1 Dec 2026): plan hours are bought
 * for ONE GPU class, so the studio picks the card here and sees that card's
 * fee, rate and saving. Every figure comes from the rate card's
 * plans[].gpu_classes (derived by the control plane from each card's live
 * rate); the My disk add-on from offer_ladder.disk, and only on a card that
 * sells it. One currency per visitor. Same sheet mechanics as BuilderSheet:
 * portal into <body>, Escape / close / backdrop close, focus returns.
 */
export function PlanConfigurator({
  plan,
  currency: pageCurrency,
  disk: pageDisk,
  loyalty: pageLoyalty,
  storageValue: pageStorageValue,
  popular,
}: {
  plan: RateCardPlan;
  currency: Currency;
  /** The public My disk offer in this currency, or null when none is on sale. */
  disk: DiskOffer | null;
  loyalty: { bonusGb: number; minPaid: number } | null;
  /** What the included storage is worth at list, in this currency, or null. */
  storageValue: number | null;
  popular: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { closing, requestClose: closeSheet } = useExit(() => setOpen(false));
  // Signed in? From this browser's cached account (the pay-builder pattern); the
  // action only renders inside the sheet, after a click, so there is no flash.
  const signedIn = useSyncExternalStore(subscribe, isSignedIn, () => false);
  const [slug, setSlug] = useState<string | null>(null);
  // Self-serve checkout (3 Dec 2026): live from the API while the sheet is open and signed in.
  // When it is on, the sheet shows the ACCOUNT's currency (the team wallet's), so a signed-in
  // visitor never sees one currency in the sheet and another at checkout.
  const { quote, refresh } = usePlanCheckout(open && signedIn, plan.code, slug ?? plan.gpu_classes?.[0]?.gpu_slug ?? null);
  const topUpOpen = useRef(false);
  const onTopUpOpen = useCallback((v: boolean) => {
    topUpOpen.current = v;
  }, []);
  const accountCur = quote?.enabled ? parseCurrency(quote.currency) : null;
  const currency: Currency = accountCur ?? pageCurrency;
  // The disk offer, loyalty and storage value are the page's currency: left out if the account's differs.
  const sameCur = currency === pageCurrency;
  const disk = sameCur ? pageDisk : null;
  const loyalty = sameCur ? pageLoyalty : null;
  const storageValue = sameCur ? pageStorageValue : null;
  const usd = currency === "USD";
  const classes = useMemo(
    () => (plan.gpu_classes ?? []).filter((c) => (usd ? c.usd_monthly_fee != null && c.usd_hourly_rate != null : true)),
    [plan.gpu_classes, usd],
  );
  const [diskOn, setDiskOn] = useState(false);
  const [diskSize, setDiskSize] = useState<number | null>(disk?.options[0]?.sizeGb ?? null);
  const opener = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [hasTeam, setHasTeam] = useState<boolean | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  // Back from /signup?plan=&gpu= (lib/return-path.ts planReturnPath): open this plan's sheet on that GPU, once.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("plan") !== plan.code) return;
    const gpu = p.get("gpu");
    const t = setTimeout(() => {
      if (gpu && (plan.gpu_classes ?? []).some((c) => c.gpu_slug === gpu)) setSlug(gpu);
      setOpen(true);
      p.delete("plan");
      p.delete("gpu");
      const qs = p.toString();
      try {
        window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`);
      } catch {
        /* the sheet is open either way */
      }
    }, 0);
    return () => clearTimeout(t);
  }, [plan.code, plan.gpu_classes]);

  useEffect(() => {
    if (!open || !signedIn || hasTeam !== null) return;
    let live = true;
    setHasTeam(cachedUser()?.customer_type === "b2b");
    teamApi("/me/team")
      .then(async (r) => {
        if (!live || !r.ok) return;
        const j = (await r.json()) as { organization?: unknown };
        setHasTeam(Boolean(j.organization));
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [open, signedIn, hasTeam]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !topUpOpen.current) closeSheet();
    };
    window.addEventListener("keydown", onKey);
    const back = opener.current;
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      back?.focus();
    };
  }, [open, closeSheet]);

  if (!classes.length) return null;
  const chosen: RateCardPlanClass = classes.find((c) => c.gpu_slug === slug) ?? classes[0];
  const m = (v: number) => formatMoney(v, currency);
  const fee = usd ? chosen.usd_monthly_fee! : chosen.monthly_fee;
  const rate = usd ? chosen.usd_hourly_rate! : chosen.hourly_rate;
  const list = usd ? chosen.usd_list_hourly : chosen.list_hourly;
  const off = list != null && list > 0 ? Math.round((1 - rate / list) * 100) : null;
  const diskHere = Boolean(chosen.my_disk && disk && disk.options.length);
  const diskOpt = diskHere ? (disk!.options.find((o) => o.sizeGb === diskSize) ?? disk!.options[0]) : null;
  const storage = plan.included_storage_gb >= 1024 ? `${Math.round(plan.included_storage_gb / 1024)} TB` : `${plan.included_storage_gb} GB`;
  const large = plan.code === "big_firm" || /large/i.test(plan.name);
  const gpuShort = (c: RateCardPlanClass) => c.gpu_name.replace(/^NVIDIA\s+/, "");
  const spec = (c: RateCardPlanClass) =>
    [c.vram_gb ? `${c.vram_gb} GB VRAM` : null, c.vcpu ? `${c.vcpu} ${c.cpu_label ?? "vCPU"}` : null, c.ram_gb ? `${c.ram_gb} GB RAM` : null]
      .filter(Boolean)
      .join(" · ");
  const requestUi = (
    sent ? (
                      <p role="status" className="mt-5 rounded-2xl bg-tint-blue px-4 py-3 text-[14px] leading-6 text-ink">
                        {sent}
                      </p>
                    ) : (
                      <>
                        {/* Starting a plan takes the first month from the team wallet and fixes a
                            term, so it is started by our team after a word with you: this sends
                            the request (POST /me/team/plan-request). */}
                        <button
                          type="button"
                          disabled={sending} aria-busy={sending}
                          className="cf-btn-primary mt-5 w-full !bg-hl !text-hl-ink hover:brightness-95 disabled:opacity-60"
                          onClick={async () => {
                            setSending(true);
                            setSendError(null);
                            trackEvent("enterprise_click", { location: "plan_request", plan: plan.code, gpu: chosen.gpu_slug });
                            try {
                              const r = await teamApi(
                                "/me/team/plan-request",
                                jsonBody("POST", {
                                  plan_code: plan.code,
                                  gpu_slug: chosen.gpu_slug,
                                  disk_size_gb: diskOn && diskOpt ? diskOpt.sizeGb : null,
                                }),
                              );
                              if (!r.ok) throw new Error(String(r.status));
                              const j = (await r.json()) as { has_team?: boolean };
                              setSent(
                                j.has_team
                                  ? "Request sent. We'll confirm the start date with you, then the first month is taken from your team wallet."
                                  : "Request sent. We'll set up your team account with this plan and confirm the start date with you.",
                              );
                            } catch {
                              setSendError("Couldn't send the request. Please try again.");
                            } finally {
                              setSending(false);
                            }
                          }}
                        >
                          {sending ? "Sending…" : hasTeam === false ? "Request a team with this plan" : "Request this plan"}
                        </button>
                        {sendError ? (
                          <p role="alert" className="mt-2 text-[13px] text-red-700">
                            {sendError}
                          </p>
                        ) : null}
                      </>
                    )
  );
  const href = `/signup?plan=${encodeURIComponent(plan.code)}&gpu=${encodeURIComponent(chosen.gpu_slug)}`;

  return (
    <>
      <button
        ref={opener}
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
          trackEvent("enterprise_click", { location: "plan_configure", plan: plan.code });
        }}
        className={`mt-8 w-full self-end ${popular ? "cfh-pill-light" : "cf-btn-primary"}`}
      >
        Configure
      </button>
      {open
        ? createPortal(
            <div
              className="fixed inset-0 z-[100] flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center sm:p-4"
              data-closing={closing || undefined}
              onClick={() => closeSheet()}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={`plan-${plan.code}-title`}
                onClick={(e) => e.stopPropagation()}
                className="relative max-h-[calc(100dvh-1.5rem)] w-full overflow-y-auto overscroll-contain rounded-t-[24px] bg-paper px-4 pt-4 pb-5 text-ink shadow-[0_30px_80px_-20px_rgb(0_0_0/0.45)] sm:max-h-[calc(100dvh-2rem)] sm:max-w-[960px] sm:rounded-[24px] sm:px-7 sm:pt-6 sm:pb-7"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 id={`plan-${plan.code}-title`} className="font-heading text-[22px] leading-7 font-medium sm:text-[26px] sm:leading-8">
                      {plan.name}
                    </h2>
                    <p className="mt-0.5 text-[14px] leading-5 text-ink-2">Pick the GPU your team&rsquo;s hours are for.</p>
                  </div>
                  <button
                    ref={closeBtn}
                    type="button"
                    onClick={() => closeSheet()}
                    aria-label="Close"
                    className="-mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[18px] text-ink-2 transition hover:bg-paper-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-blue"
                  >
                    ✕
                  </button>
                </div>

                <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
                  <div className="min-w-0 lg:col-start-1 lg:row-start-1">
                    {/* The GPU classes */}
                    <fieldset>
                      <legend className="text-[13px] font-semibold tracking-[0.06em] text-ink-3 uppercase">GPU</legend>
                      <div className="mt-2 grid gap-3 sm:grid-cols-2">
                        {classes.map((c) => {
                          const on = c.gpu_slug === chosen.gpu_slug;
                          const r = usd ? c.usd_hourly_rate! : c.hourly_rate;
                          return (
                            <label
                              key={c.gpu_slug}
                              className={`relative flex cursor-pointer flex-col rounded-[18px] border p-4 transition ${
                                on ? "border-ink bg-paper-2 shadow-[inset_0_0_0_1px_var(--color-ink)]" : "border-rule hover:border-ink/40"
                              }`}
                            >
                              <input
                                type="radio"
                                name={`gpu-${plan.code}`}
                                value={c.gpu_slug}
                                checked={on}
                                onChange={() => setSlug(c.gpu_slug)}
                                className="sr-only"
                              />
                              <span className="font-heading text-[17px] leading-6 font-medium">{gpuShort(c)}</span>
                              <span className="mt-0.5 text-[13px] leading-5 text-ink-2">{spec(c)}</span>
                              <span className="mt-3 flex items-baseline gap-2">
                                <span className="font-heading text-[20px] font-medium tabular-nums">{m(r)}</span>
                                <span className="text-[13px] text-ink-3">/ hr</span>
                                <span className="ml-auto rounded-full bg-tint-blue px-2 py-0.5 text-[12px] font-semibold text-blue-ink">
                                  {Math.round(c.discount_percent)}% off
                                </span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      <p className="mt-2 text-[13px] leading-5 text-ink-2">
                        Plan hours count on this GPU only. Other GPUs bill at pay-as-you-go rates.
                      </p>
                    </fieldset>

                    {/* My disk, only on a card that sells it (no greyed tease elsewhere) */}
                    {diskHere && diskOpt ? (
                      <div className="mt-6 rounded-[18px] border border-rule p-4">
                        <label className="flex cursor-pointer items-start gap-3">
                          <input
                            type="checkbox"
                            checked={diskOn}
                            onChange={(e) => setDiskOn(e.target.checked)}
                            className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-ink)]"
                          />
                          <span className="min-w-0">
                            <span className="block font-heading text-[16px] leading-6 font-medium">My disk for each member (optional)</span>
                            <span className="block text-[13px] leading-5 text-ink-2">
                              Each member keeps their own Windows, apps and files between sessions. Billed monthly per member who turns it on.
                            </span>
                          </span>
                        </label>
                        {diskOn ? (
                          <div className="mt-3 flex flex-wrap gap-2 pl-8" role="radiogroup" aria-label="Disk size">
                            {disk!.options.map((o) => {
                              const on = o.sizeGb === diskOpt.sizeGb;
                              return (
                                <button
                                  key={o.sizeGb}
                                  type="button"
                                  role="radio"
                                  aria-checked={on}
                                  onClick={() => setDiskSize(o.sizeGb)}
                                  className={`${chipClass(on)} min-h-11 rounded-full px-4 text-[14px] font-medium tabular-nums`}
                                >
                                  {o.sizeGb} GB · {m(o.price)}/mo
                                </button>
                              );
                            })}
                            {diskOpt.note ? <p className="w-full text-[13px] leading-5 text-ink-2">{diskOpt.note}</p> : null}
                          </div>
                        ) : null}
                      </div>
                    ) : null}

                  </div>

                  {/* The summary */}
                  <div className="min-w-0 rounded-[20px] bg-paper-2 p-5 sm:p-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
                    <p className="text-[13px] font-semibold tracking-[0.06em] text-ink-3 uppercase">{plan.name} on {gpuShort(chosen)}</p>
                    <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
                      <span className="font-heading text-[36px] leading-none font-medium tabular-nums">{m(fee)}</span>
                      <span className="text-ink-3">/ month</span>
                    </p>
                    <p className="mt-2 text-[14px] leading-6">
                      <span className="font-semibold tabular-nums">{m(rate)}/hr</span>
                      {off != null && off > 0 ? (
                        <>
                          {" "}
                          <span className="font-semibold">{off}% off</span> pay as you go{" "}
                          <s className="text-ink-3 tabular-nums">{m(list!)}/hr</s>
                        </>
                      ) : null}
                    </p>
                    <dl className="mt-4 space-y-2 border-t border-rule pt-4 text-[14px]">
                      {[
                        ["Hours / month", `${Math.round(plan.included_gpu_hours)} hrs on this GPU`],
                        ["Extra hours", `${m(rate)} / hr`],
                        ["Shared storage", `${storage}, free`],
                        ["Team logins", String(plan.named_seats)],
                        ["Minimum term", plan.commitment_months ? `${plan.commitment_months} months` : "1 month"],
                      ].map(([k, v]) => (
                        <div key={k} className="flex items-baseline justify-between gap-3">
                          <dt className="text-ink-2">{k}</dt>
                          <dd className="text-right font-medium tabular-nums">{v}</dd>
                        </div>
                      ))}
                    </dl>
                    {diskOn && diskOpt ? (
                      <div className="mt-3 border-t border-rule pt-3 text-[14px]">
                        <p className="text-ink-2">My disk, {diskOpt.sizeGb} GB</p>
                        <p className="font-medium tabular-nums">+ {m(diskOpt.price)} per member / month (optional)</p>
                      </div>
                    ) : null}
                    {diskOn && diskOpt?.firstMonth != null ? (
                      <p className="mt-1 text-[13px] leading-5 text-ink-2">
                        {`${m(diskOpt.firstMonth)} for each member’s first month on their first disk.`}
                      </p>
                    ) : null}
                    <p className="mt-4 text-[13px] leading-5 text-ink-2">
                      Paid upfront each month from your team wallet{usd ? ", no GST" : ", GST included"}.
                    </p>
                    {!signedIn ? (
                      <a
                        href={href}
                        className="cf-btn-primary mt-5 w-full !bg-hl !text-hl-ink hover:brightness-95"
                        onClick={() => trackEvent("enterprise_click", { location: "plan_signup", plan: plan.code, gpu: chosen.gpu_slug })}
                      >
                        Sign up your studio
                      </a>
                    ) : quote === null ? (
                      <button type="button" disabled className="cf-btn-primary mt-5 w-full !bg-hl !text-hl-ink opacity-60">
                        Checking your team…
                      </button>
                    ) : quote.enabled && quote.can_buy !== undefined && quote.monthly_fee != null ? (
                      <PlanCheckout
                        key={`${plan.code}:${chosen.gpu_slug}`}
                        quote={quote}
                        refresh={refresh}
                        planCode={plan.code}
                        gpuSlug={chosen.gpu_slug}
                        onTopUpOpen={onTopUpOpen}
                        fallback={requestUi}
                      />
                    ) : (
                      requestUi
                    )}
                  </div>
                    {/* Perks: true facts only */}
                    <ul className="min-w-0 space-y-2 lg:col-start-1 lg:row-start-2 text-[14px] leading-6 text-ink-2">
                      <li className="flex gap-2">
                        <Tick className="mt-[3px]" />
                        <span>
                          {storage} shared storage included, free{storageValue != null && storageValue > 0 ? ` (worth ${m(storageValue)} a month)` : ""}
                        </span>
                      </li>
                      {diskHere && disk?.firstMonthPercent ? (
                        <li className="flex gap-2">
                          <Tick className="mt-[3px]" />
                          <span>First month {disk.firstMonthPercent}% off each member&rsquo;s first My disk</span>
                        </li>
                      ) : null}
                      {diskHere && loyalty ? (
                        <li className="flex gap-2">
                          <Tick className="mt-[3px]" />
                          <span>
                            +{loyalty.bonusGb} GB free on My disk once your team has paid {m(loyalty.minPaid)} in total, the same rule as individual accounts
                          </span>
                        </li>
                      ) : null}
                      {large ? (
                        <li className="flex gap-2">
                          <Tick className="mt-[3px]" />
                          <span>A named contact and a quarterly usage review</span>
                        </li>
                      ) : null}
                    </ul>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
