import { JsonLd } from "@/components/seo/json-ld";
import { faqPage } from "@/lib/seo";
import { PackBand, StakesBand } from "@/components/home/story-brand";
import type { Currency } from "@/lib/money";
import { BRAND_KICKER, BRAND_LINE_A, BRAND_LINE_B, BRAND_SR_LINE } from "@/lib/save-time";
import { loadHomeData } from "./data";
import { interTight } from "./fonts";
import { SaveTimeRotator } from "./save-time-rotator";
import { Guide, How, Problem, Tail, VariantShell } from "./shared";
import { WaitClock } from "./wait-clock";
import { WarmUpAction } from "./warm-up-action";

/**
 * Layout A, "The clock" (27 Dec 2026). Centred, the closest to today's page:
 * the brand line, the rotating line tight under it, then a time counter where
 * the payroll counter was, and The Warm-up. No sound button, no rainbow line,
 * no step strip. The story follows as a plain scroll in today's order.
 * Type: Inter Tight for headings, Inter for body, the monospace for the clock.
 */
export default async function HomeLayoutA({ currency, live = false }: { currency: Currency; live?: boolean }) {
  const { rateCard, adhocRate, warmUp, faq, faqLd } = await loadHomeData(currency);
  return (
    <VariantShell fontVariable={interTight.variable} fontVar="--font-inter-tight">
      {live && faqLd.length ? <JsonLd data={faqPage(faqLd)} /> : null}
      <section className="px-5 pt-9 pb-10 sm:pt-12 sm:pb-14" aria-labelledby="home-a-title" data-cf-section="hero">
        <div className="cf-wide text-center">
          <p className="mx-auto text-[13px] font-semibold tracking-[0.12em] text-ink-2 uppercase sm:text-[14px]">{BRAND_KICKER}</p>
          <h1
            id="home-a-title"
            className="mx-auto mt-3 font-heading text-[clamp(34px,9.4vw,44px)] leading-[1.02] font-semibold tracking-[-0.035em] text-ink sm:text-[72px] lg:text-[88px] lg:leading-[0.98]"
          >
            <span className="block">{BRAND_LINE_A}</span>
            <span className="block">
              <span className="cf-hl-marker">{BRAND_LINE_B}</span>
            </span>
            <span className="sr-only"> {BRAND_SR_LINE}</span>
          </h1>
          <div className="mt-4 sm:mt-5">
            <SaveTimeRotator className="mx-auto max-w-[46rem] font-heading text-[19px] leading-[1.25] font-medium tracking-[-0.015em] text-ink text-balance sm:text-[25px]" />
          </div>
          <WaitClock currency={currency} className="mt-7 sm:mt-9" />
          <p className="mx-auto mt-5 max-w-[34rem] text-[15.5px] leading-6 text-ink-2 text-balance sm:text-[17px]">
            Render on a Coreframe GPU workstation, from your own laptop, and keep working.
          </p>
          <WarmUpAction offer={warmUp} currency={currency} location="home_a_hero" className="mt-5" />
        </div>
      </section>
      <Problem />
      <Guide />
      <How currency={currency} fromRate={adhocRate} />
      <StakesBand card={rateCard} currency={currency} />
      <PackBand card={rateCard} currency={currency} />
      <Tail faq={faq} current="a" live={live} />
    </VariantShell>
  );
}
