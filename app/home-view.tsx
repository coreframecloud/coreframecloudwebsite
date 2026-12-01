import type { Metadata } from "next";
import { PageByline } from "@/components/seo/page-byline";
import { WALKTHROUGH_YOUTUBE_ID } from "@/components/home/landing/walkthrough-section";
import { RedesignHero } from "@/components/home/redesign/hero";
import { Bento } from "@/components/home/redesign/bento";
import { FactsBand, BuiltFor, OfferBand, HowItWorks, LatestPosts, WhatIsCoreframe } from "@/components/home/redesign/bands";
import { PayrollBand } from "@/components/home/payroll-band";
import { Testimonials } from "@/components/home/redesign/testimonials";
import { OfferingBands, offeringPrices } from "@/components/home/redesign/offerings";
import type { Currency } from "@/lib/money";
import { OfferLadder } from "@/components/pricing/offer-ladder";
import { visitorBuilderData } from "@/lib/offer-ladder";
import {
  adhocRateValue,
  getRateCard,
  adhocRate as adhocRateFrom,
  introOfferFor,
  introOfferShort,
  ladderRanges,
  vramRangeLabel,
} from "@/lib/rate-card";

/**
 * One metadata for both copies: the description quotes no price.
 *
 * Global wording (AEO plan, 1 Nov 2026, A2): 82 % of impressions are outside
 * India, where CTR was a fifth of India's under a title ending ", India".
 * The snippet answers the one query people ask assistants ("a ready-to-use
 * cloud workstation"); CFD and Studio keep their own pages and titles.
 */
export const homeMetadata: Metadata = {
  title: { absolute: "Cloud Virtual Workstations, Ready in 4 Clicks | Coreframe" },
  description:
    "Ready-to-work cloud virtual workstations: Windows, an RTX GPU and your design software preinstalled, billed per minute. Tier III data centre, data in India.",
  alternates: { canonical: "/" },
  other: { "contact:email": "admin@coreframecloud.com" },
};

/**
 * The 11 Oct 2026 redesign (owner brief: clean and elegant like
 * world.siteground.com, our own renders behind the sections, then customer
 * words). The order:
 *
 *   1  hero        a real render, the company line, then the THREE services
 *                  as equal cards (GPU workstations · CFD · Studio), 13 Oct 2026
 *   2  the sheet   white page slides up over the hero, opening with
 *                  "What is Coreframe?" in plain sentences (30 Oct 2026, AEO)
 *   3  bands       one band per service, same order as the hero cards
 *   4  bento       the workstation in detail · team plans · per-minute · walkthrough
 *   5  facts       what's in the box, facts only, with the benchmark source
 *   6  built for   who uses it and with what
 *   7  customers   their exact words (renders nothing until there are some)
 *   8  the offer   from the live rate card, on our calendar render
 *
 * Every figure is read from the live rate card; a missing value removes its
 * line. The previous long-form sections (calculator, versus, disciplines)
 * still exist under components/home/landing for other pages.
 *
 * Rendered twice (owner, 18 Oct 2026: one currency per visitor): / in rupees
 * and app/usd/page.tsx in US dollars, which proxy.ts serves to visitors
 * outside India. Each copy shows its own currency's intro offer, the dollar
 * one only while the API publishes usd.intro_offer.
 */
export default async function HomeView({ currency }: { currency: Currency }) {
  const rateCard = await getRateCard();
  // The "from" price: the cheapest public GPU on the ladder (owner, 21 Oct 2026).
  const ladder = ladderRanges(rateCard);
  const adhocBare = adhocRateFrom(rateCard, currency);
  // "from ₹99" once more than one GPU is public; the bare rate with one.
  const adhocRate = adhocBare ? `${ladder && ladder.count > 1 ? "from " : ""}${adhocBare}` : undefined;
  const intro = introOfferFor(rateCard, currency);
  const prices = offeringPrices(rateCard, currency);
  const introLabel = intro ? introOfferShort(intro) : null;

  return (
    <main className="text-ink">
      <RedesignHero introLabel={introLabel} prices={prices} currency={currency} builder={visitorBuilderData(rateCard, currency)} />
      <div className="cfh-sheet">
        {/* The payroll tagline, first thing on the sheet (owner, 11 Nov 2026). */}
        <PayrollBand location="home_payroll_band" className="pt-16 sm:pt-20" />
        <WhatIsCoreframe fromRate={adhocRate} currency={currency} vramRange={vramRangeLabel(prices.vramSteps)} />
        <OfferingBands prices={prices} />
        <Bento
          youtubeId={WALKTHROUGH_YOUTUBE_ID}
          ladder={ladder}
          ticker={(() => {
            const hourly = adhocRateValue(rateCard, currency);
            // Per-minute billing is what the ticker shows; without it, no ticker.
            if (hourly == null || rateCard?.billing_granularity !== "per_minute") return null;
            return { hourly, currency, taxNote: currency === "USD" ? undefined : "incl. GST" };
          })()}
        />
        <HowItWorks />
      </div>
      <FactsBand currency={currency} ladder={ladder} />
      <BuiltFor />
      <Testimonials />
      <LatestPosts />
      {/* The offer ladder (owner, 1 Dec 2026), from the live rate card. */}
      <OfferLadder card={rateCard} currency={currency} className="cfh-wrap pb-12 sm:pb-16" inner="" />
      <OfferBand adhocRate={adhocRate} intro={intro} currency={currency} />
      {/* Who and when (GEO check 18 Oct 2026, G-DATES / G-BYLINE). */}
      <div className="cf-wide px-5 py-6">
        <PageByline path="/" className="text-ink-3" />
      </div>
    </main>
  );
}
