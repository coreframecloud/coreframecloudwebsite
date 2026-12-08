/**
 * Curated plans, surfaced where people decide (owner, 5 Dec 2026: "we never
 * mention our plans on the home page or the builder; they are hidden on the
 * pricing page"). The plans are the ones the rate card already publishes:
 * the Small project pack (new accounts) and the passes on the cheapest card. Nothing here
 * is a typed price; a missing block removes its card.
 *
 *   CuratedPlansStrip  the home page section under the builder, linking to
 *                      /pricing#plans (no competing primary CTA).
 *   PlansNudge         one line of chips under a builder: "Not sure how many
 *                      hours?". Where the chips go is the caller's choice
 *                      (same-page #plans on /pricing, the buy cards on
 *                      My Activity).
 *
 * One currency per visitor: everything is in the page's currency only.
 */

import Link from "next/link";
import { formatMoney, type Currency } from "@/lib/money";
import { rateCardOffers, windowLabel } from "@/lib/block-bookings";
import { diskHasAdobe } from "@/lib/disk-adobe";
import { packAdobe, packHoursLine, packOfferFor } from "@/lib/project-pack";
import type { RateCard } from "@/lib/rate-card";

export type CuratedPlan = {
  key: string;
  name: string;
  /** "6 h + My disk 350 GB with Adobe, within 4 days" */
  what: string;
  price: string;
  /** "Save 15%", "New accounts" */
  tag: string | null;
  /** A short extra: "My disk included". */
  extra: string | null;
  /** Deep link into My Activity's buy flow for this plan. */
  buyHref: string;
};

const PASS_ORDER = ["day", "week", "month"];

export function curatedPlans(card: RateCard | null, currency: Currency): CuratedPlan[] {
  const out: CuratedPlan[] = [];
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
    });
  }
  const offers = rateCardOffers(card?.block_bookings, currency);
  // The cheapest card first (owner, 8 Dec 2026: the RTX 5070, same prices, more hours).
  const offer = offers[0];
  if (offer) {
    const gpu = offer.profile_name.replace(/^NVIDIA\s+/, "").replace(/\s+\d+\s*GB$/, "");
    const packs = [...offer.packs].sort((a, b) => PASS_ORDER.indexOf(a.key) - PASS_ORDER.indexOf(b.key));
    for (const p of packs) {
      const disk = p.disk;
      const extra = disk?.included
        ? `My disk ${disk.size_gb} GB${disk.size_gb && diskHasAdobe(disk.size_gb, disk.adobe) ? " with Adobe" : ""} included`
        : disk?.terms === "first_month_off" && disk.first_month_percent
          ? `My disk first month ${disk.first_month_percent}% off`
          : null;
      out.push({
        key: p.key,
        name: p.label,
        what: `${p.hours} h on the ${gpu}, within ${windowLabel(p.window_hours)}`,
        price: formatMoney(p.price, currency),
        tag: p.discount_pct ? `Save ${Math.round(p.discount_pct)}%` : null,
        extra,
        buyHref: `/my-activity?pass=${encodeURIComponent(`${offer.profile_slug}.${p.key}`)}#passes`,
      });
    }
  }
  return out;
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex h-6 shrink-0 items-center whitespace-nowrap rounded-full border border-rule bg-paper px-2.5 text-[12px] font-semibold text-ink-2">
      {children}
    </span>
  );
}

/** Home page: "Still deciding?" with the plans as four quiet cards. */
export function CuratedPlansStrip({
  card,
  currency,
  className = "",
}: {
  card: RateCard | null;
  currency: Currency;
  className?: string;
}) {
  const plans = curatedPlans(card, currency);
  if (!plans.length) return null;
  return (
    <section className={`cfh-wrap scroll-mt-20 pt-9 sm:pt-12 ${className}`} aria-labelledby="home-plans-title" data-cf-section="curated-plans">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <h2 id="home-plans-title" className="font-heading text-[22px] leading-7 font-medium tracking-[-0.01em] text-ink sm:text-[26px] sm:leading-8">
            Still deciding? Take a ready-made plan.
          </h2>
          <p className="mt-1 text-[14px] leading-6 text-ink-2 sm:text-[15px]">
            Hours paid up front for less, with My disk where it helps. {currency === "USD" ? "No GST." : "GST included."}
          </p>
        </div>
        <Link
          href="/pricing#plans"
          data-cf-cta="home_plans_all"
          className="text-[14.5px] font-medium text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-ink"
        >
          Compare all plans
        </Link>
      </div>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        {plans.map((p) => (
          <li key={p.key} className="min-w-0">
            <Link
              href="/pricing#plans"
              data-cf-cta={`home_plan_${p.key}`}
              className="cf-glass cfh-lift group flex h-full flex-col gap-3 p-4 active:scale-[0.985] motion-reduce:transform-none focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-blue sm:p-5"
            >
              <div className="flex min-h-6 items-center justify-between gap-2">
                <p className="text-[15.5px] leading-6 font-semibold text-ink">{p.name}</p>
                {p.tag ? <Tag>{p.tag}</Tag> : null}
              </div>
              <p className="text-[14px] leading-6 text-ink-2">{p.what}</p>
              <div className="mt-auto flex items-baseline justify-between gap-2 border-t border-rule pt-3">
                <span className="font-display text-[22px] leading-7 font-bold tabular-nums text-ink">{p.price}</span>
                {p.extra ? <span className="text-right text-[12.5px] leading-5 text-ink-2">{p.extra}</span> : null}
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[13.5px] leading-6 text-ink-2">
        Running a studio or a class?{" "}
        <Link href="/pricing#pricing" className="font-medium text-ink underline decoration-rule-strong underline-offset-4">
          See team plans
        </Link>
        .
      </p>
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
  // The pack (if offered) and the Week and Month passes: the three most people pick between.
  const pick = plans.filter((p) => p.key === "project_pack" || p.key === "week" || p.key === "month").slice(0, 3);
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
