import type { Metadata } from "next";
import { PageByline } from "@/components/seo/page-byline";
import { PayrollBand } from "@/components/home/payroll-band";
import { GuideBand, ProblemBand, StakesBand } from "@/components/home/story-brand";
import { StoryDeck } from "@/components/home/story-deck";

const STORY_LABELS = ["Your work", "The feeling", "Why us", "How it works", "Your choice"];
const STORY_KEYS = ["hero", "feeling", "guide", "plan", "choice"];
// What each Next button says: a reason to keep going, not a section name.
const STORY_NEXT = ["Sound familiar?", "How we help", "How it works", "Choose how to start"];
import { BuildSection, HomeFaq, HOME_FAQ_QUESTIONS, SoftwareLine, WhatIsCoreframe } from "@/components/home/compact/story";
import { buildFaq } from "@/components/home/explainer-faq";
import { CuratedPlansStrip } from "@/components/pricing/curated-plans";
import { myDiskFaq } from "@/components/pricing/my-disk-answer";
import type { FaqItem } from "@/components/ui/faq-list";
import type { Currency } from "@/lib/money";
import { visitorBuilderData } from "@/lib/offer-ladder";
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
  title: { absolute: "Cloud Virtual Workstations, Ready in 4 Clicks | Coreframe" },
  description:
    "Ready-to-work cloud virtual workstations: Windows, an RTX GPU and your design software preinstalled, billed per minute. Tier III data centre, data in India.",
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
  const builder = visitorBuilderData(rateCard, currency);
  const storage = storageTerms(rateCard);
  // Five of the site's own answers (components/home/explainer-faq.tsx).
  const allFaq = buildFaq(storage, introOfferFor(rateCard, currency), adhocRate, currency);
  // ...and "Can I keep my setup between sessions?" with My disk in plain words
  // and the Connect launch step (owner, 1 Dec 2026), from the live rate card.
  const mine = myDiskFaq(rateCard, currency);
  const faq: FaqItem[] = [
    ...HOME_FAQ_QUESTIONS.flatMap((q) => allFaq.filter((f) => f.q === q)),
    ...(mine ? [{ q: mine.q, a: mine.node }] : []),
  ];

  return (
    <main className="text-ink">
      {/* The story as full-screen steps (owner, 20 Dec 2026): want, how it
          feels, the guide, the plan, then the choice. Each step logs
          section_seen story_<n>_<key> so the drop-off is visible per step. */}
      <StoryDeck labels={STORY_LABELS} keys={STORY_KEYS} next={STORY_NEXT}>
        <PayrollBand location="home_hero" hero currency={currency} className="pt-7 sm:pt-9" />
        <ProblemBand />
        <GuideBand />
        <WhatIsCoreframe currency={currency} fromRate={adhocRate} />
        <StakesBand card={rateCard} currency={currency} />
      </StoryDeck>
      {builder ? <BuildSection data={builder} card={rateCard} fromRate={adhocRate} currency={currency} /> : null}
      {/* Still deciding? The curated plans (owner, 5 Dec 2026), linking to /pricing#plans. */}
      <CuratedPlansStrip card={rateCard} currency={currency} />
      <HomeFaq items={faq} />
      <SoftwareLine />
      {/* Who and when (GEO check 18 Oct 2026, G-DATES / G-BYLINE). */}
      <div className="cfh-wrap py-6">
        <PageByline path="/" className="text-ink-3" />
      </div>
    </main>
  );
}
