import { HOME_FAQ_QUESTIONS } from "@/components/home/compact/story";
import { buildFaq } from "@/components/home/explainer-faq";
import { myDiskFaq } from "@/components/pricing/my-disk-answer";
import type { FaqItem } from "@/components/ui/faq-list";
import type { Currency } from "@/lib/money";
import { adhocRate as adhocRateFrom, getRateCard, introOfferFor, ladderRanges } from "@/lib/rate-card";
import { starterOfferFor } from "@/lib/starter-offer";
import { storageTerms } from "@/lib/storage-terms";

/**
 * What every home layout reads, the same way app/home-view.tsx does: the live
 * rate card, the "from" rate, The Warm-up for the page's currency and the home
 * questions. Every figure comes from the rate card; a missing value removes
 * its line. One currency per visitor.
 */
export async function loadHomeData(currency: Currency) {
  const rateCard = await getRateCard();
  const ladder = ladderRanges(rateCard);
  const adhocBare = adhocRateFrom(rateCard, currency);
  const adhocRate = adhocBare ? `${ladder && ladder.count > 1 ? "from " : ""}${adhocBare}` : undefined;
  const warmUp = starterOfferFor(rateCard?.starter_offer, currency);
  const allFaq = buildFaq(storageTerms(rateCard), introOfferFor(rateCard, currency), adhocRate, currency);
  const mine = myDiskFaq(rateCard, currency);
  const faq: FaqItem[] = [
    ...HOME_FAQ_QUESTIONS.flatMap((q) => allFaq.filter((f) => f.q === q)),
    ...(mine ? [{ q: mine.q, a: mine.node }] : []),
  ];
  // The same questions as FAQPage structured data, plain-text answers only (as app/home-view.tsx).
  const faqLd: { q: string; a: string }[] = [
    ...HOME_FAQ_QUESTIONS.flatMap((q) => allFaq.filter((f) => f.q === q)).flatMap((f) =>
      typeof f.a === "string" ? [{ q: f.q, a: f.a }] : [],
    ),
    ...(mine ? [{ q: mine.q, a: mine.a }] : []),
  ];
  return { rateCard, adhocRate, warmUp, faq, faqLd };
}

export type HomeData = Awaited<ReturnType<typeof loadHomeData>>;
