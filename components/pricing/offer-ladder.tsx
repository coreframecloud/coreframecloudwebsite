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
            {pct ? <b className="ml-1.5 font-semibold">{pct}% off</b> : null}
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

/** How many offers the opened list shows before "More offers". */
const FIRST_VIEW = 3;

function LadderLine({ l }: { l: { key: string; main: ReactNode; sub?: ReactNode } }) {
  return (
    <li className="flex min-w-0 gap-2.5">
      <Check />
      <div className="min-w-0">
        <p className="text-[14.5px] leading-6 text-ink tabular-nums">{l.main}</p>
        {l.sub ? <p className="text-[13px] leading-5 text-ink-2 tabular-nums">{l.sub}</p> : null}
      </div>
    </li>
  );
}

/** The three offers a new customer meets first, a few words each, in the page's currency. */
function offerHeadlines(card: RateCard | null, cur: Currency): ReactNode[] {
  const out: ReactNode[] = [];
  const intro = introBonus(card, cur);
  if (intro) out.push(<>First top-up <b className="font-semibold text-ink">{intro.percent}% extra</b></>);
  const disk = ladderDisk(card, cur);
  const d0 = disk?.options[0];
  const diskPct = disk?.firstMonthPercent ?? (d0?.firstMonth != null ? Math.round((1 - d0.firstMonth / d0.price) * 100) : null);
  if (diskPct) out.push(<>first My disk month <b className="font-semibold text-ink">{diskPct}% off</b></>);
  const passPcts = ladderPasses(card, cur).flatMap((p) => p.packs.map((x) => x.pct)).filter((x) => x > 0);
  if (passPcts.length) out.push(<>passes from <b className="font-semibold text-ink">{Math.min(...passPcts)}% off</b></>);
  return out;
}

/**
 * The offers as ONE line of subtext under the builder (owner, 1 Dec 2026: "no
 * long explanations"; it was a boxed section of six two-line items on every
 * page). The line is the summary of a native <details>: the full list, with
 * each offer's conditions, opens under it and is in the HTML either way.
 * `id` (default "offers") keeps /pricing#offers working.
 */
export function OfferLadder({
  card,
  currency,
  className = "",
  inner = "",
  id = "offers",
}: {
  card: RateCard | null;
  currency: Currency;
  className?: string;
  inner?: string;
  id?: string;
}) {
  const lines = offerLadderLines(card, currency);
  if (!lines.length) return null;
  const heads = offerHeadlines(card, currency);
  return (
    <div id={id} className={`${className} scroll-mt-24`} data-cf-section="offer-ladder">
      <details className={`cf-acc group ${inner}`}>
        <summary className="flex min-h-11 cursor-pointer list-none flex-wrap items-center gap-x-2 gap-y-0.5 text-[13.5px] leading-5 text-ink-2 [&::-webkit-details-marker]:hidden">
          <span className="tabular-nums">
            {heads.length
              ? heads.map((h, i) => (
                  <span key={i}>
                    {i > 0 ? " · " : ""}
                    {h}
                  </span>
                ))
              : "Offers on top-ups, My disk and passes"}
          </span>
          <span className="font-medium text-ink underline decoration-rule-strong underline-offset-4">
            <span className="group-open:hidden">Offer details</span>
            <span className="hidden group-open:inline">Hide details</span>
          </span>
        </summary>
        {/* Copy review (owner, 28 Dec 2026): at most three offers on first view; the
            minor ones fold under "More offers". Every line stays in the HTML. */}
        <ul className="mt-2 grid gap-x-8 gap-y-3 rounded-[16px] border border-rule bg-paper-2 p-4 sm:grid-cols-2 sm:p-5">
          {lines.slice(0, FIRST_VIEW).map((l) => (
            <LadderLine key={l.key} l={l} />
          ))}
          {lines.length > FIRST_VIEW ? (
            <li className="sm:col-span-2">
              <details className="cf-acc group/more">
                <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-[13.5px] font-medium text-ink underline decoration-rule-strong underline-offset-4 [&::-webkit-details-marker]:hidden">
                  <span className="group-open/more:hidden">More offers</span>
                  <span className="hidden group-open/more:inline">Fewer offers</span>
                </summary>
                <ul className="mt-2 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  {lines.slice(FIRST_VIEW).map((l) => (
                    <LadderLine key={l.key} l={l} />
                  ))}
                </ul>
              </details>
            </li>
          ) : null}
          <li className="text-[13px] leading-5 text-ink-2 sm:col-span-2">
            The first-top-up bonus and the bulk bonus never stack. Prices {taxWords(currency)}.
          </li>
        </ul>
      </details>
    </div>
  );
}
