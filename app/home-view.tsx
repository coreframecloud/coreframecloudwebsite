import type { Metadata } from "next";
import { PageByline } from "@/components/seo/page-byline";
import { PayrollBand } from "@/components/home/payroll-band";
import { BuildSection, Glance, HomeFaq, HowAndWhat, HOME_FAQ_QUESTIONS, SoftwareLine } from "@/components/home/compact/story";
import { buildFaq } from "@/components/home/explainer-faq";
import type { Currency } from "@/lib/money";
import { OfferLadder } from "@/components/pricing/offer-ladder";
import { visitorBuilderData } from "@/lib/offer-ladder";
import { storageTerms } from "@/lib/storage-terms";
import { getRateCard, adhocRate as adhocRateFrom, introOfferFor, ladderRanges, vramRangeLabel, vramSteps } from "@/lib/rate-card";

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
  other: { "contact:email": "admin@coreframecloud.com" },
};

/**
 * The home page in three screens (owner, 1 Dec 2026: "keep the design language
 * intact, but shrink the whole experience into two to three page-scroll where
 * the client understands everything we have to offer and makes an informed
 * purchase"). It was eleven sections and about ten screens at 1440x900.
 *
 *   1  the payroll line (the H1 and the pill that opens the builder sheet),
 *      then what Coreframe is: one sentence and four facts
 *   2  how it works (the workflow reel and three steps) and what you get
 *      (GPUs, software, My disk, files, security, team plans)
 *   3  "Build your workstation" on the page with the receipt and the yellow
 *      Pay, the offers as one strip, five questions, the footer
 *
 * What went, and where its content lives now: the GPU band, the bento, the
 * facts band and "Built for" are the six cards of screen 2; the workflow reel
 * replaces the five-minute walkthrough embed; the blog teaser and the closing
 * "Start with one top-up" band are gone (the footer links the blog; the
 * builder is the offer); the customer quotes carousel did not fit three
 * screens and stays on the application pages. The older sections still exist
 * under components/home for the pages that use them.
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
  // Five of the site's own answers, word for word (components/home/explainer-faq.tsx).
  const allFaq = buildFaq(storage, introOfferFor(rateCard, currency), adhocRate, currency);
  const faq = HOME_FAQ_QUESTIONS.flatMap((q) => allFaq.filter((f) => f.q === q));

  return (
    <main className="text-ink">
      {/* Screen 1 */}
      <PayrollBand location="home_hero" hero builder={builder} className="pt-9 sm:pt-12" />
      <Glance fromRate={adhocRate} currency={currency} vramRange={vramRangeLabel(vramSteps(rateCard))} />

      {/* Screen 2 */}
      <HowAndWhat card={rateCard} currency={currency} ladder={ladder} storage={storage} />

      {/* Screen 3: pay on the page, the offers, the questions. */}
      {builder ? <BuildSection data={builder} fromRate={adhocRate} currency={currency} /> : null}
      <OfferLadder card={rateCard} currency={currency} className="cfh-wrap pt-6" inner="" compact moreHref="/pricing#offers" />
      <HomeFaq items={faq} />
      <SoftwareLine />
      {/* Who and when (GEO check 18 Oct 2026, G-DATES / G-BYLINE). */}
      <div className="cfh-wrap py-6">
        <PageByline path="/" className="text-ink-3" />
      </div>
    </main>
  );
}
