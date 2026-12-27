import { PackBand, StakesBand } from "@/components/home/story-brand";
import type { Currency } from "@/lib/money";
import { BRAND_KICKER, BRAND_SR_LINE } from "@/lib/save-time";
import { loadHomeData } from "./data";
import { bricolage } from "./fonts";
import { AudienceLedger, How, Tail, VariantShell } from "./shared";
import { WarmUpAction } from "./warm-up-action";

/**
 * Layout C, "The list" (27 Dec 2026). The brand line as one big statement on
 * the left, and on the right all six "we save time for" lines at once, set
 * like a timetable. Nothing rotates and nothing counts: the first screen is
 * finished the moment it loads. The shortest page of the three: what it is,
 * the same week with and without, then The Warm-up.
 * Type: Bricolage Grotesque for headings, Inter for body.
 */
export default async function HomeLayoutC({ currency }: { currency: Currency }) {
  const { rateCard, adhocRate, warmUp, faq } = await loadHomeData(currency);
  return (
    <VariantShell fontVariable={bricolage.variable} fontVar="--font-bricolage">
      <section className="pt-7 pb-10 lg:pt-14 lg:pb-16" aria-labelledby="home-c-title" data-cf-section="hero">
        <div className="cfh-wrap grid items-center gap-9 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] lg:gap-14">
          <div className="min-w-0">
            <p className="font-heading text-[19px] leading-none font-medium tracking-[-0.01em] text-ink-2 sm:text-[24px]">{BRAND_KICKER}</p>
            <h1
              id="home-c-title"
              className="mt-3 font-heading text-[clamp(42px,12.6vw,56px)] leading-[0.95] font-bold tracking-[-0.035em] text-ink sm:text-[76px] lg:text-[84px] lg:leading-[0.93]"
            >
              <span className="block">Render faster.</span>
              <span className="block">
                <span className="cf-hl-marker">Get your</span>
              </span>
              <span className="block">
                <span className="cf-hl-marker">time back.</span>
              </span>
              <span className="sr-only"> {BRAND_SR_LINE}</span>
            </h1>
            <p className="mt-5 max-w-[31rem] text-[16px] leading-[1.6] text-ink-2 sm:mt-6 sm:text-[17.5px]">
              A full Windows workstation with an RTX GPU and your software ready, opened from the laptop you already have. You pay by the minute.
            </p>
            <WarmUpAction offer={warmUp} currency={currency} location="home_c_hero" align="start" className="mt-6" />
          </div>
          <AudienceLedger />
        </div>
      </section>
      <How currency={currency} fromRate={adhocRate} />
      <StakesBand card={rateCard} currency={currency} />
      <PackBand card={rateCard} currency={currency} />
      <Tail faq={faq} current="c" />
    </VariantShell>
  );
}
