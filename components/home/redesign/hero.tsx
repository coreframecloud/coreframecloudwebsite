import { HeroBackdrop } from "@/components/home/redesign/depth";
import type { Currency } from "@/lib/money";
import { ExplainerVideoButton } from "@/components/video/explainer-video";
import { HeroOfferingCards, type IntroShort, type OfferingPrices } from "@/components/home/redesign/offerings";
import type { VisitorBuilderData } from "@/lib/offer-ladder";

/**
 * Full-bleed hero on two Studio Pro renders made with RenderGrid on our own
 * machine (owner 1 Nov 2026: only the approved Pro renders, never the older
 * test renders; apps/tools/web/showcase pro-20 and pro-19, side by side),
 * darkened so the type reads. Phones get the living room alone (a portrait crop). Only here since
 * 16 Oct 2026: /floor-plan-to-render has its own Studio export. Until 16 Oct 2026 it
 * was the Blender 4.1 splash scene, swapped out because its licence for
 * marketing use was never confirmed.
 *
 * 13 Oct 2026 (owner): the three services sit in the hero as equals: a line
 * about the company, then one card each for GPU workstations, CFD and Studio,
 * with its hook, a real image, a status badge and its own CTA. The chip
 * ticker and the single-product headline it carried were replaced by the
 * cards; the GPU hook ("Your laptop, with an RTX 5080 behind it.") lives on
 * in the GPU card.
 *
 * The intro offer line is passed in from the live rate card and disappears
 * when the offer is switched off. No workstation price is typed here.
 */
export function RedesignHero({
  introLabel,
  prices,
  currency = "INR",
  builder,
}: {
  introLabel: IntroShort | null;
  prices: OfferingPrices;
  currency?: Currency;
  /** The visitor builder for the GPU card's sheet (1 Dec 2026); null keeps the link. */
  builder?: VisitorBuilderData | null;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-night text-white" data-cf-section="hero">
      <HeroBackdrop
        src="/heroes/home-hero-pro-2560.webp"
        alt="Two rooms side by side: a Scandinavian dining room with a round oak table and wishbone chairs, and an industrial living room with an oxblood leather sofa and black steel windows"
        mobile={{ src: "/heroes/home-hero-pro-m780.webp", width: 780, height: 1040 }}
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-r/oklch from-[#0b0d11]/92 via-[#0b0d11]/70 to-[#0b0d11]/35" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-linear-to-t/oklch from-[#0b0d11]/85 to-transparent" />

      <div className="cfh-wrap pt-24 pb-8 sm:pt-28 sm:pb-12">
        {/* Never animated: the headline is the LCP text (18 Oct 2026). */}
        <div className="max-w-[56rem]">
          <p className="mb-4 inline-block rounded-md bg-white/12 px-3 py-1.5 text-[13px] font-semibold tracking-[0.12em] uppercase sm:mb-5">
            Cloud virtual workstations · Worldwide
          </p>
          <h1 className="font-heading text-[30px] leading-[1.1] font-medium tracking-[-0.02em] sm:text-[40px] lg:text-[46px]">
            {/* The "heavy work" yellow underline was dropped 31 Oct 2026: the GPU
                card's yellow memory counter takes the hero's second yellow
                (with the Live badge). */}
            Our machines do the heavy work.
            <br className="hidden sm:block" /> <span className="text-white/75">You keep the laptop you own.</span>
          </h1>
          <p className="mt-4 hidden max-w-[40rem] text-[16px] leading-[1.6] text-white/85 sm:block sm:text-[17px]">
            A ready-to-work cloud virtual workstation in four clicks: Windows, a GPU and your design
            software, billed by the minute. Plus CFD for ducts and pipes, and concept images from a
            floor plan.
          </p>
          {/* "How it works" right under the headline (funnel review, owner
              approved 30 Nov 2026): the home page converts best, and the reel
              answers "what is this" before the cards. Dollar visitors get the
              cut without rupee prices. */}
          <ExplainerVideoButton video="how" currency={currency} where="home_hero" tone="dark" className="mt-5 max-w-[340px]" />
        </div>

        <div className="mt-6 sm:mt-8">
          <HeroOfferingCards introLabel={introLabel} prices={prices} builder={builder} />
        </div>
        {/* The trust line (AEO plan 1 Nov 2026, A1): the approved hosting claim,
            facts only. Never Tier IV, never a provider, never a city. */}
        <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-[13px] leading-6 text-white/85 sm:text-[14px]" aria-label="How it is hosted">
          {["Tier III data centre", "Data stays in India", "Billed per minute", "Encrypted streaming"].map((t) => (
            <li key={t} className="flex items-center gap-2">
              <span aria-hidden className="h-1 w-1 rounded-full bg-white/60" />
              {t}
            </li>
          ))}
        </ul>
      </div>
      <p className="cfh-wrap pb-20 text-[13px] text-white/70 sm:pb-28">
        Background: two rooms created with Coreframe RenderGrid.
      </p>
    </section>
  );
}
