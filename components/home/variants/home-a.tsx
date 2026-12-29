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
 * Type: Inter Tight for headings and statement lines, Inter for body, the
 * monospace only for the clock digits.
 */
export default async function HomeLayoutA({ currency, live = false }: { currency: Currency; live?: boolean }) {
  const { rateCard, adhocRate, warmUp, faq, faqLd } = await loadHomeData(currency);
  return (
    <VariantShell fontVariable={interTight.variable} fontVar="--font-inter-tight">
      {live && faqLd.length ? <JsonLd data={faqPage(faqLd)} /> : null}
      <section className="px-5 pt-8 pb-12 sm:pt-12 sm:pb-16" aria-labelledby="home-a-title" data-cf-section="hero">
        <div className="cf-wide text-center">
          <p className="mx-auto text-[13px] leading-5 font-semibold tracking-[0.12em] text-ink-2 uppercase sm:text-[14px]">{BRAND_KICKER}</p>
          <h1
            id="home-a-title"
            className="mx-auto mt-4 font-heading text-[clamp(34px,9.4vw,44px)] leading-[1.02] font-semibold tracking-[-0.035em] text-ink sm:text-[72px] lg:text-[88px] lg:leading-[0.98]"
          >
            <span className="block">{BRAND_LINE_A}</span>
            <span className="block">
              <span className="cf-hl-marker">{BRAND_LINE_B}</span>
            </span>
            <span className="sr-only"> {BRAND_SR_LINE}</span>
          </h1>
          <div className="mt-6">
            <SaveTimeRotator className="mx-auto max-w-[46rem] font-heading text-[19px] leading-[1.3] font-medium tracking-[-0.015em] text-ink text-balance sm:text-[24px]" />
          </div>
          <WaitClock currency={currency} className="mt-8 sm:mt-10" />
          <p className="mx-auto mt-6 hidden max-w-[34rem] text-[16px] leading-6 text-ink-2 text-balance sm:block sm:text-[17px] sm:leading-7">
            Open your Blender, D5 or Twinmotion file on an RTX&nbsp;5070 or 5080 from your laptop. The software is installed before you connect.
          </p>
          <WarmUpAction offer={warmUp} currency={currency} location="home_a_hero" className="mt-6" />
        </div>
      </section>
      <Problem />
      <Guide warmUp={warmUp} currency={currency} />
      <How currency={currency} fromRate={adhocRate} />
      <StakesBand card={rateCard} currency={currency} />
      <PackBand card={rateCard} currency={currency} />
      <Tail faq={faq} current="a" live={live} />
    </VariantShell>
  );
}
