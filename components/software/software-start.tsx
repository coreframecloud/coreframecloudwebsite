import { StartSmallLine } from "@/components/pricing/start-small-line";
import type { StarterOffer } from "@/lib/starter-offer";
import Link from "next/link";
import { GpuPickCards } from "@/components/go/gpu-start";
import type { Currency } from "@/lib/money";
import { BYOL_RESET_NOTE } from "@/lib/software-fit";
import type { SoftwareStartData } from "@/lib/software-start";
import { PayBuilder } from "@/components/pricing/pay-builder";
import { PointerText } from "@/components/ui/pointer-text";

/**
 * Software landing pages: price first, ONE big action, account only at Start
 * (owner, 10-11 Nov 2026). Reuses the GPU price-first flow shipped 11 Nov
 * (components/go/gpu-start.tsx, lib/gpu-start.ts) without changing it: the
 * hero, the picker, the closing panel and the phone's sticky bar all carry the
 * same "Start on <card>" button, defaulting to the card recommended for this
 * software, and the picker changes it everywhere at once.
 *
 * 1 Dec 2026 (owner: refresh the software pages in the pricing page's design
 * language): the picker is now "Build your workstation" (the same builder,
 * receipt and yellow Pay as /pricing, with the workflow reel on desktop), and
 * every "Start on <card>" selects that card in it and scrolls there, so a
 * visitor chooses and pays on the page. Without a builder (no rate card) the
 * older picker and buttons stand.
 *
 * Every figure comes from the live rate card in the page's currency only; with
 * no rate card the price lines drop out and the button falls back to the
 * picker's default (or disappears when there is nothing to start).
 *
 * 20 Dec 2026 (owner): the home page story is the top of the funnel, so the
 * hero and closing buttons now read "See how it works" and go to "/". The
 * builder below stays where it is.
 */

function priceWords(d: SoftwareStartData): string | null {
  if (!d.from) return null;
  return `${d.many ? "From " : ""}${d.from}`;
}

/** The hero's price block and the one big button. Holds #cf-hero-cta for the sticky bar. */
export function SoftwareStartHero({
  data,
  where,
  appName,
}: {
  data: SoftwareStartData;
  where: string;
  appName?: string;
}) {
  const price = priceWords(data);
  if (!data.defaultSlug) {
    // Rate card unreachable: one plain way on, still no account wall first.
    return (
      <div id="cf-hero-cta" className="mt-7">
        <Link href="/" data-cf-cta={`to_home_${where}`} className="cf-btn-go w-full sm:w-auto sm:px-12">
          See how it works <span aria-hidden>→</span>
        </Link>
      </div>
    );
  }
  return (
    <div className="mt-6 max-w-[540px]" data-cf-section="software-price">
      {price ? (
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-heading text-[34px] leading-none font-semibold text-ink sm:text-[40px]">{price}</span>
          <span className="text-[15px] leading-5 text-ink-2">
            an hour, {data.tax}
            {data.perMinute ? ", billed per minute" : ""}
          </span>
        </p>
      ) : null}
      {/* "First top-up ..." sat here until 1 Dec 2026 (owner): the offer is in
          the builder's receipt and the offers line right below the hero. */}
      {data.rec ? (
        <p className="mt-2 text-[14.5px] leading-5 text-ink-2">
          <span className="font-semibold text-ink">Recommended{appName ? ` for ${appName}` : ""}:</span> {data.rec.name},{" "}
          {data.rec.vram} GB VRAM
        </p>
      ) : null}
      <div id="cf-hero-cta" className="mt-4">
        {/* The home page story is the top of the funnel (owner, 20 Dec 2026):
            the hero's main button goes there, not to the builder or sign-up. */}
        <Link
          href="/"
          data-cf-cta={`to_home_${where}`}
          className={data.builder ? "cfh-pill-light min-h-12 w-full px-7 text-[15px] !text-ink sm:w-auto" : "cf-btn-go w-full sm:w-auto sm:px-12"}
        >
          See how it works <span aria-hidden>→</span>
        </Link>
      </div>
      <p className="mt-2 text-[13.5px] leading-5 text-ink-3">
        {data.builder ? "Already sure? Choose your hours and pay below. " : ""}
        <a href="#pick-a-gpu" className="underline underline-offset-4">Other GPUs</a>
      </p>
    </div>
  );
}

/** Preinstalled vs bring your own licence, and why the recommended card. */
export function SoftwareFitPanel({ data, className = "" }: { data: SoftwareStartData; className?: string }) {
  const fit = data.fit;
  if (!fit) return null;
  return (
    <section className={`cf-col ${className}`} aria-labelledby="whats-on-the-machine">
      <h2 id="whats-on-the-machine" className="cf-section-title">
        {fit.app}: what&rsquo;s installed, what you bring.
      </h2>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-[20px] border border-rule bg-paper-2 p-5">
          <p className="text-[13px] font-semibold tracking-[0.06em] text-ink-3 uppercase">Already installed</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {fit.preinstalled.map((a) => (
              <li key={a} className="rounded-full bg-tint-mint px-3 py-1 text-[14px] text-ink">
                {a}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[20px] border border-rule bg-paper-2 p-5">
          <p className="text-[13px] font-semibold tracking-[0.06em] text-ink-3 uppercase">Bring your own licence</p>
          {fit.byol.length ? (
            <ul className="mt-3 flex flex-wrap gap-2">
              {fit.byol.map((a) => (
                <li key={a} className="rounded-full border border-rule px-3 py-1 text-[14px] text-ink">
                  {a}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-[14px] leading-5 text-ink-2">Nothing for {fit.app}.</p>
          )}
        </div>
      </div>
      <PointerText text={`${fit.licenceNote}${fit.byol.length ? ` ${BYOL_RESET_NOTE}` : ""}`} className="mt-4 text-[15px] leading-6 break-words text-ink-2" />
      <p className="mt-1 text-[15px] leading-6">
        <Link href="/apps" className="text-ink underline underline-offset-4">
          Everything on the machine
        </Link>
      </p>
      {/* "The GPU we recommend" box went on 1 Dec 2026: the hero names the
          card and "What GPU do I need?" below gives the reason. */}
    </section>
  );
}

/** The picker: every live card with its price; picking one changes every Start button. */
export function SoftwarePickSection({
  data,
  currency,
  where,
  title,
  footnote,
  className = "",
  starter,
}: {
  data: SoftwareStartData;
  currency: Currency;
  where: string;
  title: string;
  footnote?: React.ReactNode;
  className?: string;
  /** The Warm-up from the rate card (null = not on sale): the quiet "start small" line above the builder. */
  starter?: StarterOffer | null;
}) {
  if (!data.defaultSlug) return null;
  if (data.builder) {
    return (
      <section className={`mx-auto w-full max-w-[1180px] scroll-mt-20 ${className}`} aria-labelledby="pick-a-gpu">
        <div className="cf-col !max-w-none lg:px-0">
          <h2 id="pick-a-gpu" className="cf-section-title scroll-mt-24">
            {title}
          </h2>
          <p className="mt-3 max-w-[44rem] text-[15px] leading-6 text-ink-2">
            One price per GPU-hour{currency === "USD" ? ", in US dollars" : ", in rupees"}. The recommended card is picked; choose your hours and pay here.
          </p>
          {/* The smaller start, one quiet line (23 Dec 2026): the builder opens on a full order. */}
          {starter !== undefined ? (
            <StartSmallLine offer={starter} currency={currency} location={`${where}_builder`} className="mt-1" />
          ) : null}
        </div>
        <div id="build" className="mt-5 scroll-mt-24">
          <PayBuilder
            data={data.builder}
            where={`${where}_builder`}
            layout={{ heading: null, stickyBar: "fixed", reel: { where: `${where}_builder` }, initialGpu: data.defaultSlug }}
          />
        </div>
        {footnote ? <div className="mx-auto mt-4 max-w-[680px] text-[14px] leading-6 text-ink-2 lg:mx-0">{footnote}</div> : null}
      </section>
    );
  }
  return (
    <section className={`cf-col scroll-mt-20 ${className}`} aria-labelledby="pick-a-gpu">
      <h2 id="pick-a-gpu" className="cf-section-title scroll-mt-24">
        {title}
      </h2>
      <p className="mt-3 text-[15px] leading-6 text-ink-2">
        One price per GPU-hour{currency === "USD" ? ", in US dollars" : ", in rupees"}. The recommended card is picked; tap another to change it.
      </p>
      <div className="mt-5">
        <GpuPickCards
          gpus={data.gpus}
          defaultSlug={data.defaultSlug}
          amount={data.amount}
          introHours={data.introHours}
          currency={currency}
          where={`${where}_cards`}
          soon={data.soon}
        />
      </div>
      {footnote ? <div className="mt-4 text-[14px] leading-6 text-ink-2">{footnote}</div> : null}
    </section>
  );
}

/** The closing action: the same button again, and the phone's sticky bar. */
export function SoftwareStartEnd({
  data,
  where,
  className = "",
}: {
  data: SoftwareStartData;
  where: string;
  className?: string;
}) {
  if (!data.defaultSlug) return null;
  // The closing button goes to the home page story too (owner, 20 Dec 2026).
  return (
    <div className={`cf-col ${className}`}>
      <Link href="/" data-cf-cta={`to_home_${where}_end`} className="cf-btn-go w-full sm:w-auto sm:px-12">
        See how it works <span aria-hidden>→</span>
      </Link>
      <p className="mt-3 text-[14px] text-ink-3">
        New to it?{" "}
        <Link href="/how-to-use" className="underline underline-offset-4">
          How a session works
        </Link>
        .
      </p>
    </div>
  );
}
