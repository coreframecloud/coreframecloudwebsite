/**
 * The offer ladder as a compact list (owner, 1 Dec 2026), for the landing
 * page and /pricing: first top-up, first month of My disk, second top-up,
 * passes, bulk tiers. Check marks, struck prices and ONE yellow highlight
 * (the disk's first-month tag), in the page's currency only.
 *
 * Every line is drawn from the live rate card (lib/offer-ladder.ts) and drops
 * out when its block is missing; with nothing to show, nothing renders.
 * Wording: top-up bonuses are "extra" (never "off"); "off" is only for the
 * disk's first month and the passes.
 *
 * A server component.
 */

import type { ReactNode } from "react";
import { formatMoney, type Currency } from "@/lib/money";
import { introBonus, ladderBulkTiers, ladderDisk, ladderLoyalty, ladderPasses, ladderSecond } from "@/lib/offer-ladder";
import { publicGpus, shortGpuName, taxWords, type RateCard } from "@/lib/rate-card";

function Check() {
  return (
    <span aria-hidden="true" className="mt-[2px] grid h-6 w-6 flex-none place-items-center rounded-full bg-blue text-white">
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
        <path d="M3 8.5l3.2 3L13 4.5" />
      </svg>
    </span>
  );
}

export function offerLadderLines(card: RateCard | null, cur: Currency): { key: string; main: ReactNode; sub?: ReactNode }[] {
  const m = (v: number) => formatMoney(v, cur);
  const lines: { key: string; main: ReactNode; sub?: ReactNode }[] = [];

  const intro = introBonus(card, cur);
  if (intro) {
    lines.push({
      key: "intro",
      main: (
        <>
          First top-up: <b className="font-semibold">{intro.percent}% extra</b> GPU credit{intro.cap ? `, up to ${m(intro.cap)}` : ""}
        </>
      ),
      sub: intro.validityDays ? `The bonus is for GPU hours, to use within ${intro.validityDays} days.` : "The bonus is for GPU hours.",
    });
  }

  const disk = ladderDisk(card, cur);
  const d0 = disk?.options[0];
  if (disk && d0) {
    const gpu = publicGpus(card).find((g) => g.slug === disk.gpuSlug);
    const pct = disk.firstMonthPercent ?? (d0.firstMonth != null ? Math.round((1 - d0.firstMonth / d0.price) * 100) : null);
    lines.push({
      key: "disk",
      main:
        d0.firstMonth != null ? (
          <>
            Your first month of My disk: <s className="text-ink-3">{m(d0.price)}</s> <b className="font-semibold">{m(d0.firstMonth)}</b>
            {pct ? <span className="ml-2 inline-block rounded-full bg-hl px-2 py-0.5 align-[2px] text-[12px] font-bold text-hl-ink">{pct}% off</span> : null}
          </>
        ) : (
          <>
            My disk, your own Windows kept between sessions: <b className="font-semibold">{m(d0.price)}</b> a month
          </>
        ),
      sub: `${d0.firstMonth != null ? `Then ${m(d0.price)} a month for ${d0.sizeGb} GB` : `${d0.sizeGb} GB`}${
        gpu ? ` on the ${shortGpuName(gpu.name)}` : ""
      }. Your apps and settings stay installed.${d0.firstMonth != null ? " First disk per account." : ""}`,
    });
  }

  const second = ladderSecond(card, cur);
  if (second) {
    lines.push({
      key: "second",
      main: (
        <>
          Top up again{second.windowDays ? ` within ${second.windowDays} days` : ""}: <b className="font-semibold">{second.percent}% extra</b>
          {second.cap ? `, up to ${m(second.cap)}` : ""}
        </>
      ),
      sub: "GPU credit on your second top-up, or the bulk bonus if that is larger.",
    });
  }

  for (const p of ladderPasses(card, cur)) {
    const packs = p.packs.filter((x) => x.pct > 0);
    if (!packs.length) continue;
    lines.push({
      key: `passes-${p.gpu}`,
      main: (
        <>
          Passes on the {p.gpu}: {packs.map((x, i) => (
            <span key={x.label}>
              {i > 0 ? ", " : ""}
              {Math.round(x.hours * 10) / 10} h <b className="font-semibold">{x.pct}% off</b>
            </span>
          ))}
        </>
      ),
      sub: "A block of hours paid up front at a lower hourly price.",
    });
  }

  const tiers = ladderBulkTiers(card, cur);
  if (tiers.length) {
    const lo = tiers[0].percent;
    const hi = tiers[tiers.length - 1].percent;
    lines.push({
      key: "bulk",
      main: (
        <>
          Every top-up from {m(tiers[0].min)} earns <b className="font-semibold whitespace-nowrap">{lo === hi ? `${lo}%` : `${lo}-${hi}%`} extra</b>
        </>
      ),
      sub: tiers.map((t) => `${m(t.min)}: ${t.percent}%`).join(" · "),
    });
  }

  const loyal = ladderLoyalty(card, cur);
  if (loyal && disk) {
    const gpu = publicGpus(card).find((g) => g.slug === disk.gpuSlug);
    lines.push({
      key: "loyalty",
      main: (
        <>
          Loyal customers: <b className="font-semibold">+{loyal.bonusGb} GB on My disk, free</b>, once you have paid {m(loyal.minPaid)} in total
        </>
      ),
      sub: `Added automatically the next time your disk${gpu ? ` on the ${shortGpuName(gpu.name)}` : ""} is not in use. Your monthly price stays the same.`,
    });
  }
  return lines;
}

export function OfferLadder({
  card,
  currency,
  className = "cf-section px-5 pb-0",
  inner = "cf-wide",
  id = "offers",
  compact = false,
  moreHref,
  stack = false,
}: {
  card: RateCard | null;
  currency: Currency;
  className?: string;
  inner?: string;
  id?: string;
  /**
   * One strip (1 Dec 2026, the three-screen pages): the headline of each
   * offer in three columns, without its second line. The conditions stay one
   * tap away (`moreHref`, the full list on /pricing) and the no-stacking note
   * stays under it.
   */
  compact?: boolean;
  moreHref?: string;
  /** The full list in one column, for a half-width slot beside another block. */
  stack?: boolean;
}) {
  const lines = offerLadderLines(card, currency);
  if (!lines.length) return null;
  return (
    <section id={id} className={`${className} scroll-mt-20`} aria-labelledby={`${id}-title`} data-cf-section="offer-ladder">
      <div className={inner}>
        {compact ? (
          <div className="rounded-[24px] border border-rule bg-paper-2 px-5 py-5 sm:px-7">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2 id={`${id}-title`} className="font-heading text-[20px] leading-7 font-medium text-ink sm:text-[22px]">
                <span className="mr-3 align-[2px] text-[12.5px] font-semibold tracking-[0.12em] text-ink-2 uppercase">Offers</span>
                More credit at every step.
              </h2>
              {moreHref ? (
                <a href={moreHref} className="inline-flex min-h-11 items-center text-[14px] font-medium text-ink underline decoration-rule underline-offset-4 hover:decoration-ink lg:min-h-0">
                  Every offer and its terms&nbsp;<span aria-hidden="true">→</span>
                </a>
              ) : null}
            </div>
            <ul className="mt-3 grid gap-x-8 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {lines.map((l) => (
                <li key={l.key} className="flex min-w-0 gap-2.5">
                  <Check />
                  <p className="min-w-0 text-[14.5px] leading-6 text-ink tabular-nums">{l.main}</p>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[13px] leading-5 text-ink-2">
              The first-top-up bonus and the bulk bonus never stack. Prices {taxWords(currency)}.
            </p>
          </div>
        ) : (
        <div className={`rounded-[24px] border border-rule bg-paper-2 p-5 ${stack ? "sm:p-6" : "sm:p-8"}`}>
          <p className="text-[13px] font-semibold tracking-[0.12em] text-ink-2 uppercase">Offers</p>
          <h2 id={`${id}-title`} className={stack ? "mt-2 font-heading text-[24px] leading-8 font-medium text-ink" : "cf-section-title mt-3"}>More credit at every step.</h2>
          <ul className={`mt-5 grid gap-x-8 gap-y-4 ${stack ? "" : "md:grid-cols-2"}`}>
            {lines.map((l) => (
              <li key={l.key} className="flex min-w-0 gap-3">
                <Check />
                <div className="min-w-0">
                  <p className="text-[16px] leading-6 text-ink tabular-nums">{l.main}</p>
                  {l.sub ? <p className="mt-0.5 text-[14px] leading-5 text-ink-2 tabular-nums">{l.sub}</p> : null}
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[13px] leading-5 text-ink-2">
            The first-top-up bonus and the bulk bonus never stack. Prices {taxWords(currency)}.
          </p>
        </div>
        )}
      </div>
    </section>
  );
}
