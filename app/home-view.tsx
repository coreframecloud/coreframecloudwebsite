import type { Metadata } from "next";
import { PageByline } from "@/components/seo/page-byline";
import { JsonLd } from "@/components/seo/json-ld";
import { faqPage } from "@/lib/seo";
import { PayrollBand } from "@/components/home/payroll-band";
import { GuideBand, PACK_BUY_HREF, PackBand, ProblemBand, QUOTES, StakesBand } from "@/components/home/story-brand";
import { GuideMobile, PlanMobile, ProblemMobile } from "@/components/home/story-mobile";
import { StoryDeck } from "@/components/home/story-deck";
import { WarmUpHeroButton } from "@/components/home/warm-up-cta";
import { starterOfferFor, WARM_UP_NAME } from "@/lib/starter-offer";

// Six steps (owner, 20 Dec 2026): the last one is the Small project pack, with "Other options" linking out.
const STORY_LABELS = ["Your time", "The wait", "Why us", "How it works", "Two ways", "Start small"];
const STORY_KEYS = ["hero", "feeling", "guide", "plan", "choice", "pack"];
// What each Next button says: a reason to keep going, not a section name.
const STORY_NEXT = ["Sound familiar?", "How we save time", "How it works", "Compare", "Start small"];
import { HomeFaq, HOME_FAQ_QUESTIONS, SoftwareLine, WhatIsCoreframe } from "@/components/home/compact/story";
import { buildFaq } from "@/components/home/explainer-faq";
import { myDiskFaq } from "@/components/pricing/my-disk-answer";
import type { FaqItem } from "@/components/ui/faq-list";
import type { Currency } from "@/lib/money";
import { storageTerms } from "@/lib/storage-terms";
import { getRateCard, adhocRate as adhocRateFrom, introOfferFor, ladderRanges } from "@/lib/rate-card";

/**
 * One metadata for both copies: the description quotes no price.
 *
 * Global wording (AEO plan, 1 Nov 2026, A2): 82 % of impressions are outside
 * India, where CTR was a fifth of India's under a title ending ", India".
 * The snippet answers the one query people ask assistants ("a ready-to-use
 * cloud workstation").
 */
export const homeMetadata: Metadata = {
  title: { absolute: "Coreframe Cloud: Render Faster, Get Your Time Back" },
  description:
    "Running out of time? Render faster on a cloud GPU workstation: Windows, an RTX GPU and your design software ready, from any laptop. Billed per minute, data in India.",
  alternates: { canonical: "/" },
  other: { "contact:email": "support@coreframecloud.com" },
};

/**
 * The home page (owner, 1 Dec 2026, three passes the same day). It was eleven
 * sections and about ten screens; then the builder sat straight under the
 * hook, which read as asking for payment before saying what Coreframe is. Now:
 *
 *   1  the payroll line (the H1)
 *   2  "What is Coreframe?" as one picture, the workflow reel beside it
 *   3  "Build your workstation" with the receipt and yellow Pay, the offers
 *      as one line under it
 *   4  five questions, the application links, the footer
 *
 * The older sections still exist under components/home for the pages that
 * use them.
 *
 * Every figure is read from the live rate card; a missing value removes its
 * line. Rendered twice (owner, 18 Oct 2026: one currency per visitor): / in
 * rupees and app/usd/page.tsx in US dollars, which proxy.ts serves to
 * visitors outside India.
 */
export default async function HomeView({ currency }: { currency: Currency }) {
  const rateCard = await getRateCard();
  // The "from" price: the cheapest public GPU on the ladder (owner, 21 Oct 2026).
  const ladder = ladderRanges(rateCard);
  const adhocBare = adhocRateFrom(rateCard, currency);
  // "from ₹99" once more than one GPU is public; the bare rate with one.
  const adhocRate = adhocBare ? `${ladder && ladder.count > 1 ? "from " : ""}${adhocBare}` : undefined;
  const storage = storageTerms(rateCard);
  // Five of the site's own answers (components/home/explainer-faq.tsx).
  // The Warm-up (owner, 21 Dec 2026): while the rate card lists it, the main actions lead its audience there.
  const warmUp = starterOfferFor(rateCard?.starter_offer, currency);
  const allFaq = buildFaq(storage, introOfferFor(rateCard, currency), adhocRate, currency);
  // ...and "Can I keep my setup between sessions?" with My disk in plain words
  // and the Connect launch step (owner, 1 Dec 2026), from the live rate card.
  const mine = myDiskFaq(rateCard, currency);
  const faq: FaqItem[] = [
    ...HOME_FAQ_QUESTIONS.flatMap((q) => allFaq.filter((f) => f.q === q)),
    ...(mine ? [{ q: mine.q, a: mine.node }] : []),
  ];

  // The same questions as FAQPage structured data (site review, 23 Dec 2026):
  // the home page showed them but, alone among the pages with a question
  // list, carried no markup for them. Plain-text answers in this copy's
  // currency, exactly what the visible list says.
  const faqLd: { q: string; a: string }[] = [
    ...HOME_FAQ_QUESTIONS.flatMap((q) => allFaq.filter((f) => f.q === q)).flatMap((f) =>
      typeof f.a === "string" ? [{ q: f.q, a: f.a }] : [],
    ),
    ...(mine ? [{ q: mine.q, a: mine.a }] : []),
  ];

  return (
    <main className="text-ink">
      {faqLd.length ? <JsonLd data={faqPage(faqLd)} /> : null}
      {/* The story as full-screen steps (owner, 20 Dec 2026): want, how it
          feels, the guide, the plan, then the choice. Each step logs
          section_seen story_<n>_<key> so the drop-off is visible per step. */}
      <StoryDeck labels={STORY_LABELS} keys={STORY_KEYS} next={STORY_NEXT} finalHref={PACK_BUY_HREF} finalLabel="Try the pack"
        warmUpLabel={warmUp ? `Start ${WARM_UP_NAME}` : null}>
        <PayrollBand location="home_hero" hero currency={currency} className="pt-7 sm:pt-9"
          heroAction={warmUp ? <WarmUpHeroButton offer={warmUp} currency={currency} /> : null} />
        {/* Phones get their own one-screen version of steps 2 to 4 (owner, 20 Dec 2026: "mobile must be mobile size"). */}
        <div>
          <div className="md:hidden"><ProblemMobile /></div>
          <div className="hidden md:block"><ProblemBand /></div>
        </div>
        <div>
          <div className="md:hidden"><GuideMobile quote={QUOTES[0]} /></div>
          <div className="hidden md:block"><GuideBand warmUp={warmUp} currency={currency} /></div>
        </div>
        <div>
          <div className="md:hidden"><PlanMobile currency={currency} /></div>
          <div className="hidden md:block"><WhatIsCoreframe currency={currency} fromRate={adhocRate} /></div>
        </div>
        <StakesBand card={rateCard} currency={currency} />
        <PackBand card={rateCard} currency={currency} />
      </StoryDeck>
      {/* 20 Dec 2026 (owner): no builder or plans on the home page; a new visitor is never asked for a big payment
          here. Hourly, team plans and enterprise are "Other options" on the last step and open their own pages. */}
      <HomeFaq items={faq} />
      <SoftwareLine />
      {/* Who and when (GEO check 18 Oct 2026, G-DATES / G-BYLINE). */}
      <div className="cfh-wrap py-6">
        <PageByline path="/" className="text-ink-3" />
      </div>
    </main>
  );
}
