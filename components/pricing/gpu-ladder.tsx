/**
 * The GPU ladder (owner, 21 Oct 2026): every public GPU workstation profile
 * from the live rate card, cheapest first, with its spec line and its hourly
 * price in the visitor's currency and only that currency.
 *
 * Nothing here is typed. The rows are whatever /public/rate-card returns,
 * which is one GPU on the day this ships and five once the others are made
 * public, so the layout has to look right with one row and with five: a
 * stacked list, name and price on the first line, spec chips underneath.
 *
 * A server component: the page fetches the card once and passes it in, like
 * every other price on the site.
 */

import {
  comingSoonChips,
  comingSoonGpus,
  formatHourly,
  gpuIntroEligible,
  gpuSpecChips,
  introOfferFor,
  publicGpus,
  shortGpuName,
  taxWords,
  type RateCard,
} from "@/lib/rate-card";
import type { Currency } from "@/lib/money";
import { GpuLaunchButton } from "@/components/go/gpu-start";
import { ChooseGpuButton } from "@/components/pricing/choose-gpu-button";
import { LicenceNotice } from "@/components/licence/licence-notice";

export function GpuLadder({
  card,
  currency = "INR",
  title,
  compact = false,
  launch,
  choose = false,
  licence,
}: {
  card: RateCard | null;
  /** The visitor's display currency (proxy.ts): one currency per page. */
  currency?: Currency;
  /** Optional heading above the list. */
  title?: string;
  /** Tighter rows for a page section that is not the pricing table. */
  compact?: boolean;
  /**
   * A big "Launch" button on every live, priced card (owner, 31 Oct 2026,
   * GPU workstations page). Since 10 Nov 2026 (price first, account at Start)
   * it carries THIS card and the first top-up through sign-up to the
   * pre-filled payment step, then to Connect (lib/gpu-start.ts); signed in, it
   * goes straight to the payment step. `location` tells the clicks apart.
   */
  launch?: { location: string };
  /**
   * "Choose" on every live, priced card instead of Launch (owner, 1 Dec 2026,
   * /pricing): selects that card in the page's builder (#build) and scrolls
   * up to it, where Pay is. Wins over `launch`.
   */
  choose?: boolean;
  /**
   * The licence statement under the list (gpu-product-1110, item 3): "full"
   * (S1) or "short" (S2). Renders only with NEXT_PUBLIC_LICENCE_NOTICE=1.
   */
  licence?: "full" | "short";
}) {
  const gpus = publicGpus(card);
  if (!gpus.length) {
    return (
      <p className="text-sm leading-6 text-ink-2">
        Live GPU prices are briefly unavailable. Email{" "}
        <a href="mailto:admin@coreframecloud.com" className="text-blue underline underline-offset-4">
          admin@coreframecloud.com
        </a>{" "}
        and we will send the current rate card.
      </p>
    );
  }
  const tax = taxWords(currency);
  const firstTopup = introOfferFor(card, currency)?.price ?? null;
  const action = choose || Boolean(launch);
  return (
    <div data-gpu-ladder="" className="min-w-0">
      {title ? <p className="cf-eyebrow mb-4">{title}</p> : null}
      <ul className="divide-y divide-rule overflow-hidden rounded-[20px] border border-rule bg-paper-2">
        {gpus.map((g) => {
          const price = formatHourly(g, currency, card);
          const onRequest = price === "On request";
          // Owner, 21 Oct 2026: the intro hours apply on the reference GPU and
          // every cheaper card; a dearer card says nothing.
          const introApplies = gpuIntroEligible(g, card, currency);
          return (
            <li
              key={g.slug}
              className={`grid min-w-0 gap-x-6 gap-y-2 ${compact ? "px-5 py-4" : "px-5 py-5 sm:px-6"} sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center`}
            >
              <div className="min-w-0">
                <p className={`flex flex-wrap items-center gap-2 font-heading font-medium text-ink ${compact ? "text-[17px]" : "text-[19px]"}`}>
                  <span>
                    {g.gpu_count > 1 ? `${g.gpu_count}× ` : ""}
                    {g.name}
                  </span>
                  {g.badge ? (
                    // The card's tag from the control plane (Entry / More
                    // memory / Fast rendering / Big scenes), the same word
                    // Connect shows on the tile (owner, 22 Oct 2026).
                    <span className="rounded-full border border-rule bg-paper px-2.5 py-0.5 font-sans text-[13px] font-semibold tracking-[0.02em] text-ink-2">
                      {g.badge}
                    </span>
                  ) : null}
                  {introApplies ? (
                    <span className="rounded-full bg-tint-blue px-2.5 py-0.5 font-sans text-[13px] font-semibold tracking-[0.02em] text-blue-ink">
                      Intro hours apply
                    </span>
                  ) : null}
                </p>
                <ul className="mt-1.5 flex flex-wrap gap-x-1.5 gap-y-1 text-[13.5px] leading-5 text-ink-2">
                  {gpuSpecChips(g).map((c, i) => (
                    <li key={c} className="flex items-center gap-1.5">
                      {i > 0 ? <span aria-hidden="true" className="text-ink-3">·</span> : null}
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {/* With Launch: price and button share one row on phones, the
                  button filling the rest of the row (52 px tall). */}
              <div className={action ? "flex items-center gap-4 sm:flex-col sm:items-end sm:gap-3" : "sm:text-right"}>
                <div className={action ? "shrink-0 sm:text-right" : undefined}>
                  <p className={`font-semibold text-ink ${compact ? "text-[19px]" : "text-[24px]"} leading-none`}>
                    {onRequest ? "On request" : price.replace("/hr", "")}
                  </p>
                  {!onRequest ? <p className="mt-1 text-[13px] text-ink-3">per GPU-hour, {tax}</p> : null}
                </div>
                {action ? (
                  onRequest ? (
                    // Not live: a neutral label, never a button.
                    <span className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full border border-rule px-6 sm:flex-none text-[14px] font-semibold tracking-[0.04em] text-ink-3 uppercase sm:w-auto" aria-disabled="true">
                      On request
                    </span>
                  ) : choose ? (
                    <ChooseGpuButton slug={g.slug} name={shortGpuName(g.name)} className="flex-1 sm:flex-none" />
                  ) : (
                    <GpuLaunchButton
                      slug={g.slug}
                      name={shortGpuName(g.name)}
                      amount={firstTopup}
                      where={launch!.location}
                      className="cf-launch flex-1 sm:flex-none"
                    />
                  )
                ) : null}
              </div>
            </li>
          );
        })}
        {comingSoonGpus(card).map((g) => (
          // Coming soon (owner, 15 Nov 2026): what the card is, no price, nothing to press.
          <li
            key={g.slug}
            data-coming-soon=""
            className={`grid min-w-0 gap-x-6 gap-y-2 ${compact ? "px-5 py-4" : "px-5 py-5 sm:px-6"} sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center`}
          >
            <div className="min-w-0">
              <p className={`font-heading font-medium text-ink-2 ${compact ? "text-[17px]" : "text-[19px]"}`}>{g.name}</p>
              <ul className="mt-1.5 flex flex-wrap gap-x-1.5 gap-y-1 text-[13.5px] leading-5 text-ink-3">
                {comingSoonChips(g).map((c, i) => (
                  <li key={c} className="flex items-center gap-1.5">
                    {i > 0 ? <span aria-hidden="true">·</span> : null}
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className={action ? "flex sm:justify-end" : "sm:text-right"}>
              <span className="inline-flex min-h-10 items-center rounded-full border border-dashed border-rule px-4 text-[13px] font-semibold tracking-[0.04em] text-ink-2 uppercase">
                Coming soon
              </span>
            </div>
          </li>
        ))}
      </ul>
      {licence ? <LicenceNotice variant={licence} className="mt-3" /> : null}
    </div>
  );
}
