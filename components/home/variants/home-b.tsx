import { JsonLd } from "@/components/seo/json-ld";
import { faqPage } from "@/lib/seo";
import { Check } from "lucide-react";
import { PackBand, StakesBand } from "@/components/home/story-brand";
import { ExplainerVideo, ExplainerVideoButton } from "@/components/video/explainer-video";
import { ABROAD_LINE, USD_PAY_LINE, type Currency } from "@/lib/money";
import { BRAND_KICKER, BRAND_LINE_A, BRAND_LINE_B, BRAND_SR_LINE } from "@/lib/save-time";
import { loadHomeData } from "./data";
import { instrumentSerif } from "./fonts";
import { SaveTimeRotator } from "./save-time-rotator";
import { Guide, How, Tail, VariantShell } from "./shared";
import { WarmUpAction } from "./warm-up-action";

/**
 * Layout B, "See it" (27 Dec 2026). Two columns, no counter: the brand line in
 * a serif on the left with the rotating line and The Warm-up, and the product
 * itself on the right (the 30-second reel already on the home page). The page
 * then answers in the order a careful buyer asks: what changes for me, how it
 * works, why trust you, how do I start.
 * Type: Instrument Serif only for the H1 and the section titles (roman, italic
 * for the promise), Inter for everything else.
 */
const FACTS = ["Your own RTX GPU every session", "Pay by the minute", "Your files stay in India"];

export default async function HomeLayoutB({ currency, live = false }: { currency: Currency; live?: boolean }) {
  const { rateCard, adhocRate, warmUp, faq, faqLd } = await loadHomeData(currency);
  return (
    // font-synthesis: the serif has one weight; a heading that asks for bold stays regular, never smeared.
    <VariantShell fontVariable={instrumentSerif.variable} fontVar="--font-instrument" mode="titles" className="[font-synthesis:none]">
      {live && faqLd.length ? <JsonLd data={faqPage(faqLd)} /> : null}
      <section className="pt-8 pb-12 lg:pt-12 lg:pb-16" aria-labelledby="home-b-title" data-cf-section="hero">
        <div className="cfh-wrap grid items-center gap-9 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14">
          <div className="min-w-0">
            <p className="text-[13px] leading-5 font-semibold tracking-[0.12em] text-ink-2 uppercase sm:text-[14px]">{BRAND_KICKER}</p>
            <h1
              id="home-b-title"
              className="mt-4 text-[clamp(40px,11.4vw,50px)] leading-[1] tracking-[-0.015em] text-ink sm:text-[76px] lg:text-[96px] lg:leading-[0.96]"
            >
              <span className="block">{BRAND_LINE_A}</span>
              <span className="block italic">
                <span className="cf-hl-marker">{BRAND_LINE_B}</span>
              </span>
              <span className="sr-only"> {BRAND_SR_LINE}</span>
            </h1>
            <div className="mt-6">
              <SaveTimeRotator className="max-w-[36rem] text-[18px] leading-[1.35] font-medium tracking-[-0.01em] text-ink sm:text-[22px]" />
            </div>
            <p className="mt-4 hidden max-w-[34rem] text-[16px] leading-6 text-ink-2 sm:block sm:text-[17px] sm:leading-7">
              Open your Blender, D5 or Twinmotion file on an RTX&nbsp;5070 or 5080 from your laptop. The software is installed before you connect.
            </p>
            <WarmUpAction offer={warmUp} currency={currency} location="home_b_hero" align="start" className="mt-6" />
            <ul className="mt-3 flex flex-col gap-x-6 gap-y-1.5 text-[14px] leading-5 text-ink-2 sm:mt-4 sm:flex-row sm:flex-wrap">
              {FACTS.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check size={15} strokeWidth={2.6} className="shrink-0 text-ink" aria-hidden />
                  {f}
                </li>
              ))}
            </ul>
            {/* Copy review (owner, 28 Dec 2026): the buyer abroad asks about distance, and how they pay. */}
            <p className="mt-3 hidden max-w-[34rem] text-[13.5px] leading-5 text-ink-2 sm:block">
              {ABROAD_LINE}
              {currency === "USD" ? ` ${USD_PAY_LINE}` : ""}
            </p>
            {/* Phones: the reel is one row that opens it, so the button stays on the first screen. */}
            <ExplainerVideoButton video="how" currency={currency} where="home_b_hero_phone" label="Who it is for, in 30 seconds" className="mt-7 lg:hidden" />
          </div>
          <div className="hidden lg:block">
            <ExplainerVideo video="how" currency={currency} where="home_b_hero" preload="metadata" caption="Who it is for, in 30 seconds" widthClass="max-w-[320px]" />
          </div>
        </div>
      </section>
      <StakesBand card={rateCard} currency={currency} />
      <How currency={currency} fromRate={adhocRate} reel={false} />
      <Guide warmUp={warmUp} currency={currency} />
      <PackBand card={rateCard} currency={currency} />
      <Tail faq={faq} current="b" live={live} />
    </VariantShell>
  );
}
