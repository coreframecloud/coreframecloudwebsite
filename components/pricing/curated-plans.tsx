/**
 * Curated plans, surfaced where people decide (owner, 5 Dec 2026: "we never
 * mention our plans on the home page or the builder; they are hidden on the
 * pricing page"). The plans are the ones the rate card already publishes:
 * the Small project pack (new accounts) and the passes on the cheapest card. Nothing here
 * is a typed price; a missing block removes its card.
 *
 *   CuratedPlansStrip  the dark "Still deciding?" band: home page (links to
 *                      /pricing) and under the /pricing builder (same-page
 *                      jumps to the buy cards).
 *   PlansNudge         one line of chips under a builder: "Not sure how many
 *                      hours?". Where the chips go is the caller's choice
 *                      (same-page #plans on /pricing, the buy cards on
 *                      My Activity).
 *
 * One currency per visitor: everything is in the page's currency only.
 */

import Link from "next/link";
import { formatMoney, type Currency } from "@/lib/money";
import { DISK_NO, DISK_YES, PASS_META, PASS_PICK, passLine, perHourLabel, rateCardOffers, sortPacks } from "@/lib/block-bookings";
import { packAdobe, packHoursLine, packOfferFor } from "@/lib/project-pack";
import type { RateCard } from "@/lib/rate-card";
import { starterOfferFor, WARM_UP_BUY_PATH } from "@/lib/starter-offer";
import { OfferGate } from "@/components/pricing/offer-gate";
import { CardSwitch } from "@/components/pricing/card-switch";

export type CuratedPlan = {
  key: string;
  name: string;
  /** "6 h + My disk 350 GB with Adobe, within 14 days" */
  what: string;
  price: string;
  /** "Save 15%", "New accounts" */
  tag: string | null;
  /** A short extra: "My disk included". */
  extra: string | null;
  /** Deep link into My Activity's buy flow for this plan. */
  buyHref: string;
  /** Who it is for (owner, 21 Dec 2026: "brand the packs for who"). */
  audience?: string;
  /** One line over the card that names the cost of waiting. */
  ribbon?: string;
  /** The own-disk row (owner, 21 Dec 2026): true = your own disk for the plan's
   *  days, false = a fresh machine each session, absent = no row. */
  disk?: boolean;
};

/* Who each plan is for, and the one ribbon each may carry (owner, 21 Dec 2026).
   "Most chosen" goes only where it is true: The Side Project is our most-bought
   ready-made plan (checked 21 Dec 2026); no pass has sold yet, so Studio carries
   "Best value", never a popularity claim. The passes' lines live with the passes
   (PASS_META), so /pricing's pass tiles say the same. */
const AUDIENCE: Record<string, { audience: string; ribbon?: string }> = {
  warm_up: { audience: "For trying Coreframe before you commit" },
  project_pack: { audience: "For new creators and one-off projects", ribbon: "Most chosen by new creators" },
  ...PASS_META,
};

export function curatedPlans(card: RateCard | null, currency: Currency, offerIndex = 0): CuratedPlan[] {
  const out: CuratedPlan[] = [];
  // The Warm-up leads while the API has it on sale (owner, 21 Dec 2026).
  const warm = starterOfferFor(card?.starter_offer, currency);
  if (warm) {
    out.push({
      key: "warm_up",
      name: warm.label,
      what: `${warm.minutes} minutes on the ${warm.gpu_name}, within ${warm.days} days`,
      price: formatMoney(warm.price, currency),
      tag: "New accounts",
      extra: "Limited-time offer",
      buyHref: WARM_UP_BUY_PATH,
    });
  }
  const pack = packOfferFor(card?.project_pack, currency);
  if (pack) {
    out.push({
      key: "project_pack",
      name: pack.label,
      what: `${packHoursLine(pack, true)} + My disk ${pack.disk_gb} GB${packAdobe(pack) ? " with Adobe" : ""}, within ${pack.days} days`,
      price: formatMoney(pack.price, currency),
      tag: "New accounts",
      extra: "For one short project",
      buyHref: "/my-activity?pack=1#project-pack",
      disk: true,
    });
  }
  const offers = rateCardOffers(card?.block_bookings, currency);
  // The cheapest card first (owner, 8 Dec 2026: the RTX 5070, same prices, more hours);
  // the band's switch asks for the other cards by index (owner, 21 Dec 2026).
  const offer = offers[offerIndex];
  if (offer) {
    const gpu = offer.profile_name.replace(/^NVIDIA\s+/, "").replace(/\s+\d+\s*GB$/, "");
    const packs = sortPacks(offer.packs);
    // Owner 21 Dec 2026: one line per pass, the price per hour, and the own-disk row; no fine print.
    for (const p of packs) {
      out.push({
        key: p.key,
        name: p.label,
        what: passLine(p, gpu),
        price: formatMoney(p.price, currency),
        tag: p.discount_pct ? `Save ${Math.round(p.discount_pct)}%` : null,
        extra: perHourLabel(p, currency),
        buyHref: `/my-activity?pass=${encodeURIComponent(`${offer.profile_slug}.${p.key}`)}#passes`,
        disk: Boolean(p.disk?.included),
      });
    }
  }
  return out.map((p) => ({ ...p, ...(AUDIENCE[p.key] ?? {}) }));
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex h-6 shrink-0 items-center whitespace-nowrap rounded-full border border-rule bg-paper px-2.5 text-[12px] font-semibold text-ink-2">
      {children}
    </span>
  );
}

/** A hand-drawn arrow that draws itself as it scrolls into view (CSS only, see .cf-scribble). */
export function Scribble({ className = "", down = false }: { className?: string; down?: boolean }) {
  if (down) {
    return (
      <svg viewBox="0 0 90 120" fill="none" aria-hidden className={`cf-scribble ${className}`}>
        <path pathLength={1} d="M8 8c34-2 56 18 44 38-9 15-30 4-20-10 12-16 40-2 38 34-1 16-6 30-12 40" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <path pathLength={1} d="M44 98l14 14 12-18" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 170 96" fill="none" aria-hidden className={`cf-scribble ${className}`}>
      <path
        pathLength={1}
        d="M6 14c28-10 70-12 96 6 22 15 14 40-6 38-18-2-14-28 8-30 24-2 44 18 52 52"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path pathLength={1} d="M142 70l14 12 6-18" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * "Still deciding?" as a dark band so it stands out from the white page
 * (owner, 8 Dec 2026: "must be contrast color so people look at it"), with
 * hand-drawn arrows that lead the eye into the plan tiles ("free flowing
 * arrows to direct users"). Used on the home page and right under the
 * builder on /pricing, where each tile jumps to its buy card.
 */
export function CuratedPlansStrip({
  card,
  currency,
  where = "home",
  hrefFor = (p) => (p.key === "warm_up" ? "/pricing#starter-offer" : p.key === "project_pack" ? "/pricing#project-pack" : "/pricing#passes"),
  allHref = "/pricing#plans",
  wrapClass = "cfh-wrap",
  className = "",
  title,
  sub,
  starFirst = false,
}: {
  card: RateCard | null;
  currency: Currency;
  where?: string;
  hrefFor?: (p: CuratedPlan) => string;
  allHref?: string | null;
  wrapClass?: string;
  className?: string;
  title?: React.ReactNode;
  sub?: React.ReactNode;
  /** Highlight the entry plan instead of the biggest saving (/pricing, owner 21 Dec 2026). */
  starFirst?: boolean;
}) {
  const cards = rateCardOffers(card?.block_bookings, currency);
  const planSets = (cards.length ? cards : [null]).map((_, n) => curatedPlans(card, currency, n));
  const plans = planSets[0];
  if (!plans.length) return null;
  const cardLabels = cards.map((o) => o.profile_name.replace(/^NVIDIA\s+/, "").replace(/\s+\d+\s*GB$/, ""));
  const best = Math.max(0, ...plans.map((p) => Number(/(\d+)%/.exec(p.tag ?? "")?.[1] ?? 0)));
  const top = starFirst
    ? plans[0]
    : plans.reduce<CuratedPlan | null>((a, p) => {
        const n = Number(/(\d+)%/.exec(p.tag ?? "")?.[1] ?? 0);
        return n && n === best && !a ? p : a;
      }, null);
  const titleId = `${where}-plans-title`;
  return (
    <section
      className={`relative isolate mt-10 scroll-mt-20 overflow-hidden bg-night py-12 text-white sm:mt-14 sm:py-16 ${className}`}
      id={`${where === "home" ? "home" : "plans"}-band`}
      aria-labelledby={titleId}
      data-cf-section="curated-plans"
    >
      {/* A soft blue glow so the band reads as a stage, not a slab. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_15%_0%,rgb(45_127_249/0.35),transparent_70%),radial-gradient(40%_60%_at_95%_100%,rgb(255_212_59/0.14),transparent_70%)]"
      />
      <div className={wrapClass}>
        <div className="relative flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div className="min-w-0 max-w-[52rem]">
            <h2 id={titleId} className="font-heading text-[26px] leading-[1.15] font-medium tracking-[-0.015em] text-white sm:text-[36px]">
              {title ?? (
                <>
                  Still deciding? Take a <span className="cf-hl-underline">ready-made plan</span>.
                </>
              )}
            </h2>
            <p className="mt-2 text-[15px] leading-6 text-white/75 sm:text-[16px]">
              {sub ?? <>Hours paid up front for less, with My disk where it helps. {currency === "USD" ? "No GST." : "GST included."}</>}
            </p>
          </div>
          {allHref ? (
            <Link
              href={allHref}
              data-cf-cta={`${where}_plans_all`}
              className="text-[14.5px] font-medium text-white underline decoration-white/40 underline-offset-4 hover:decoration-white"
            >
              Compare all plans
            </Link>
          ) : null}
        </div>

        {/* The arrows: one from the heading into the tiles, one to the best saving. */}
        <div className="relative mt-3 hidden h-[72px] lg:block" aria-hidden>
          <Scribble className="absolute left-[2%] top-0 h-[84px] w-[150px] text-hl" />
          {best ? (
            <div className="absolute right-[6%] top-0 flex items-start gap-2 text-hl">
              <span className="mt-1 -rotate-3 font-heading text-[18px] font-medium">Save up to {best}%</span>
              <Scribble className="h-[78px] w-[120px] -scale-x-100 rotate-6" />
            </div>
          ) : null}
        </div>

        <CardSwitch
          where={where}
          labels={cardLabels}
          panes={planSets.map((set, n) => (
        <ul key={n} className="mt-6 grid gap-3 sm:grid-cols-2 lg:mt-1 lg:grid-cols-[repeat(auto-fit,minmax(210px,1fr))] lg:gap-4">
          {set.map((p) => {
            const star = top?.key === p.key;
            const gate = p.key === "warm_up" ? "starter_offer" : p.key === "project_pack" ? "project_pack" : null;
            const tile = (
              // Phone (owner, 21 Dec 2026): the entry plans, then Studio, then the other passes.
              <li
                key={p.key}
                className={`min-w-0 ${gate ? "max-sm:order-1" : p.key === PASS_PICK ? "max-sm:order-2" : "max-sm:order-3"}`}
              >
                <Link
                  href={hrefFor(p)}
                  data-cf-cta={`${where}_plan_${p.key}`}
                  className={`cfh-lift group flex h-full flex-col gap-3 rounded-[20px] bg-white p-4 text-ink shadow-[0_18px_40px_-18px_rgb(0_0_0/0.6)] active:scale-[0.985] motion-reduce:transform-none focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-hl sm:p-5 ${
                    star ? "ring-[3px] ring-hl" : ""
                  }`}
                >
                  {p.ribbon ? (
                    <p className="-mx-4 -mt-4 rounded-t-[20px] bg-blue px-4 py-2 text-[12.5px] leading-5 font-semibold text-white sm:-mx-5 sm:-mt-5 sm:px-5">
                      {p.ribbon}
                    </p>
                  ) : null}
                  <div className="flex min-h-6 items-center justify-between gap-2">
                    <p className="text-[16px] leading-6 font-semibold text-ink">{p.name}</p>
                    {p.tag ? <Tag>{p.tag}</Tag> : null}
                  </div>
                  {p.audience ? <p className="-mt-2 text-[13px] leading-5 font-medium text-blue-ink">{p.audience}</p> : null}
                  <p className="text-[14px] leading-6 text-ink-2">{p.what}</p>
                  {p.disk !== undefined ? (
                    <p className={`flex gap-2 text-[13px] leading-5 ${p.disk ? "font-medium text-ink" : "text-ink-3"}`}>
                      <span
                        aria-hidden="true"
                        className={`mt-[1px] grid h-[18px] w-[18px] flex-none place-items-center rounded-full ${p.disk ? "bg-tint-blue text-blue-ink" : "bg-ink/5 text-ink-3"}`}
                      >
                        {p.disk ? "✓" : "×"}
                      </span>
                      {p.disk ? DISK_YES : DISK_NO}
                    </p>
                  ) : null}
                  <div className="mt-auto border-t border-rule pt-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-[24px] leading-7 font-bold tabular-nums text-ink">{p.price}</span>
                      <span
                        className={`inline-flex min-h-9 items-center gap-1 rounded-full px-3.5 text-[13.5px] font-semibold transition ${
                          star ? "bg-hl text-hl-ink" : "bg-ink text-white group-hover:bg-ink/85"
                        }`}
                      >
                        See plan <span aria-hidden className="transition-transform group-hover:translate-x-0.5">&rarr;</span>
                      </span>
                    </div>
                    <p className="mt-1.5 min-h-5 text-[12.5px] leading-5 text-ink-2">{p.extra ?? ""}</p>
                  </div>
                </Link>
              </li>
            );
            return gate ? (
              <OfferGate key={p.key} offer={gate}>
                {tile}
              </OfferGate>
            ) : (
              tile
            );
          })}
        </ul>
          ))}
        />
        <p className="mt-4 text-[13.5px] leading-6 text-white/70">
          Running a studio or a class?{" "}
          <Link href="/pricing#pricing" className="font-medium text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
            See team plans
          </Link>
          .
        </p>
      </div>
    </section>
  );
}

/** Under a builder: one line, two or three plan chips. */
export function PlansNudge({
  plans,
  hrefFor,
  allHref,
  where,
  className = "",
}: {
  plans: CuratedPlan[];
  hrefFor: (p: CuratedPlan) => string;
  allHref: string;
  where: string;
  className?: string;
}) {
  // The pack (if offered) and the Pro and Studio passes side by side, so Studio reads as the pick
  // (owner, 21 Dec 2026: Studio is the obvious choice).
  const pick = plans.filter((p) => p.key === "project_pack" || p.key === "pro" || p.key === "studio").slice(0, 3);
  if (!pick.length) return null;
  return (
    <div
      className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[16px] border border-rule bg-paper-2 px-4 py-3 ${className}`}
      data-cf-section="plans-nudge"
    >
      <p className="text-[14px] leading-6 text-ink">
        <span className="font-semibold">Not sure how many hours?</span> <span className="text-ink-2">Pick a ready-made plan:</span>
      </p>
      <ul className="flex flex-wrap gap-2">
        {pick.map((p) => (
          <li key={p.key}>
            <a
              href={hrefFor(p)}
              data-cf-cta={`${where}_plan_${p.key}`}
              className="group/chip cf-press inline-flex min-h-9 items-center gap-1.5 rounded-full border border-rule-strong bg-paper px-3.5 text-[13.5px] font-medium text-ink transition-colors hover:bg-paper-2 hover:border-ink active:border-ink active:bg-ink active:text-white focus:border-ink focus:bg-ink focus:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              {p.name}
              <span className="tabular-nums text-ink-2 group-hover/chip:text-ink group-active/chip:text-white/80 group-focus/chip:text-white/80">· {p.price}</span>
            </a>
          </li>
        ))}
      </ul>
      <a href={allHref} data-cf-cta={`${where}_plans_all`} className="text-[13.5px] font-medium text-ink underline decoration-rule-strong underline-offset-4 sm:ml-auto">
        All plans
      </a>
    </div>
  );
}
