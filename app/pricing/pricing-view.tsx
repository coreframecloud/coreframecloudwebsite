import { PageByline } from "@/components/seo/page-byline";
import type { Metadata } from "next";
import { ViewContent } from "@/components/analytics/view-content";
import { JsonLd } from "@/components/seo/json-ld";
import { ORG_ID, SITE, breadcrumbList, gpuLadderOffers, planOffers } from "@/lib/seo";
import { packCards, packOfferFor } from "@/lib/project-pack";
import { rateCardOffers } from "@/lib/block-bookings";
import { cardLabel } from "@/lib/plan-bullets";
import { PlanBuyProvider, type ChoiceView } from "@/components/pricing/plan-buy";
import { OfferLadder } from "@/components/pricing/offer-ladder";
import { CuratedPlansStrip } from "@/components/pricing/curated-plans";
import { PayBuilder } from "@/components/pricing/pay-builder";
import { CustomiseToggle } from "@/components/pricing/customise-toggle";
import { visitorBuilderData } from "@/lib/offer-ladder";
import { PricingSection } from "@/components/home/pricing-section";
import { ExplainerFaq } from "@/components/home/explainer-faq";
import {
  getRateCard,
  adhocRate as adhocRateFrom,
  introOfferFor,
  billingPoints,
  bestOverageRate,
  bestOverageRateUsd,
  entryPlanFeeUsd,
  entryPlanFee,
  storageRatePerTb,
  perMinuteRate,
  sessionCostExample,
  commitmentIsCheaper,
  lowestPublishedHourly,
  lowestPlanClassRate,
  planStorageIsFree,
  publicGpus,
  shortGpuName,
} from "@/lib/rate-card";
import { storageTerms } from "@/lib/storage-terms";
import { formatMoney, USD_PAY_LINE, usdRates, type Currency } from "@/lib/money";
import { starterHeadline, starterOfferFor, WARM_UP_NAME } from "@/lib/starter-offer";

/**
 * One metadata per copy, each in its own currency (owner, 18 Oct 2026: one
 * currency per visitor). The title fits in 60 characters (SEO review T9).
 */
export async function pricingMetadata(currency: Currency): Promise<Metadata> {
  return {
    // 1 Nov 2026 (AEO plan A10): say what is priced. 51 characters.
    title: { absolute: "Cloud Workstation Pricing, by the Minute | Coreframe" },
    description:
      currency === "USD"
        ? "Cloud GPU workstations by the minute in US dollars with no GST: build your workstation and pay on the page, plus team plans."
        : "Cloud GPU workstations by the minute with GST included: build your workstation and pay on the page, plus team plans.",
    alternates: { canonical: "/pricing" },
  };
}

/**
 * Pricing got its own page when the landing page was rebuilt.
 *
 * It used to be an anchor, `/#pricing`, three-quarters of the way down a very
 * long homepage. Nine places across the site linked to that anchor and the nav
 * pointed at it, which meant "Pricing" scrolled you into the middle of a sales
 * page instead of answering the question.
 *
 * The FAQ lives here too, and that is not filler. It carries the site's
 * FAQPage structured data — live markup Google is already using — and it was
 * orphaned when it came off the landing page. Its questions are almost all
 * about money and commitment, so this is where they belonged anyway.
 *
 * Every workstation figure comes from the control-plane rate card.
 *
 * 1 Dec 2026: CFD and Studio are retired from the website (owner); the page
 * prices GPU workstations only.
 *
 * 15 Oct 2026: rendered twice, as /pricing (INR) and /usd/pricing (USD, for
 * visitors outside India; proxy.ts rewrites to it). The USD copy reads the
 * rate card's `usd` block (usdRates() falls back to the approved constants),
 * shows no GST. Everything is global (owner, 15 Oct 2026): team plans and the
 * storage add-on show their dollar prices too. The INR copy is unchanged.
 */
export default async function PricingView({ currency }: { currency: Currency }) {
  const usdView = currency === "USD";
  const rateCard = await getRateCard();
  const builderData = visitorBuilderData(rateCard, currency);
  const usd = usdRates(rateCard);
  // The "from" price: the cheapest public GPU on the ladder, in the page's
  // currency (owner, 21 Oct 2026). Each GPU's own rate is in <GpuLadder/>.
  const ladderCount = publicGpus(rateCard).length;
  // "from ₹99" once more than one GPU is public; the bare rate with one.
  const adhocRate = adhocRateFrom(rateCard, currency) ?? undefined;
  const adhocLabel = adhocRate ? `${ladderCount > 1 ? "from " : ""}${adhocRate}` : undefined;
  // The page's own currency's offer: $20 = 8 hours on the dollar copy while
  // the API publishes usd.intro_offer (owner, 18 Oct 2026), else none.
  const intro = introOfferFor(rateCard, currency);
  // Copy review (owner, 28 Dec 2026): the lead names the cards and the software, from the rate card.
  const pricedNames = [...new Set(publicGpus(rateCard).filter((g) => g.hourly_rate_rupees != null).map((g) => shortGpuName(g.name)))];
  const cardNames = pricedNames.length ? pricedNames.join(pricedNames.length === 2 ? " and " : ", ") : null;
  const cardChoice = pricedNames.length ? pricedNames.join(" or ") : null;
  const planNames = [...new Set((rateCard?.plans ?? []).filter((p) => !p.quote_on_request).flatMap((p) => (p.gpu_classes ?? []).map((c) => shortGpuName(c.gpu_name))))];
  const warmUp = starterOfferFor(rateCard?.starter_offer, currency);
  const storage = storageTerms(rateCard);
  // Plans compared on what an included hour actually costs (the rate card's
  // effective_included_hourly_rupees), not the extra-hour rate.
  // Since 1 Dec 2026 plans are priced per GPU class: "from" the lowest plan
  // rate on any card (lowestPlanClassRate); an older API falls back to the
  // per-included-hour figure.
  const classFrom = lowestPlanClassRate(rateCard);
  const lowest = classFrom ? null : lowestPublishedHourly(rateCard);
  const lowestPlan = lowest ? (rateCard?.plans ?? []).find((pl) => pl.name === lowest.planName) : undefined;
  const effectiveFrom = classFrom
    ? { rupees: classFrom.value, planName: classFrom.planName, gpuName: classFrom.gpuName, storageFree: planStorageIsFree(classFrom.plan) }
    : lowest
      ? { ...lowest, storageFree: lowestPlan ? planStorageIsFree(lowestPlan) : false }
      : null;

  // The structured data keeps an INR Offer (India) and a USD Offer
  // (elsewhere) for each price: invisible, and true of both copies. Every
  // VISIBLE price is in the visitor's currency only (owner, 18 Oct 2026).
  const catalogLd = {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    "@id": `${SITE}/pricing#catalog`,
    name: "Coreframe Cloud prices, India (INR, GST included) and elsewhere (USD)",
    url: `${SITE}/pricing`,
    provider: { "@id": ORG_ID },
    itemListElement: [
      // One Offer pair per public GPU on the ladder (owner, 21 Oct 2026).
      ...gpuLadderOffers(rateCard, `${SITE}/pricing`),
      // The ready-made plans: passes, The Side Project, The Warm-up (23 Dec 2026).
      ...planOffers(rateCard, `${SITE}/pricing`),
    ],
  };

  // Buy in place (owner, 21 Dec 2026): the pass cards both switches list, and the
  // GPU choice for The Side Project (the one plan that asks), in this page's currency.
  const passCards = rateCardOffers(rateCard?.block_bookings, currency).map((o) => o.profile_slug);
  const pagePack = packOfferFor(rateCard?.project_pack, currency);
  const choices: Record<string, ChoiceView> = pagePack
    ? {
        project_pack: {
          name: pagePack.label,
          options: packCards(pagePack).map((c) => ({
            slug: c.profile_slug,
            label: cardLabel(c.gpu_name),
            detail: `${c.hours} hours`,
            price: formatMoney(pagePack.price, currency),
          })),
        },
      }
    : {};

  return (
    <PlanBuyProvider cardSlugs={passCards} choices={choices}>
    <main className="text-ink" data-usd-view={usdView ? "" : undefined}>
      <JsonLd data={catalogLd} />
      <ViewContent name="Pricing" category="pricing" />
      <JsonLd data={breadcrumbList([{ name: "Pricing", path: "/pricing" }])} />
      {/* Pay on the page (owner, 1 Dec 2026: "they should be able to pay
          within the same page, not by scrolling"): a short header, then the
          builder with its receipt and the yellow Pay as the first section, so
          the whole order fits the first 1440x900 viewport. The old dark hero,
          the three-service summary row and the offers block above it pushed
          Pay below the fold. Pay is the sign-up CTA (sign-up, then the payment
          step with this amount, lib/gpu-start.ts). */}
      {/* 21 Dec 2026 (owner): the page opened on a ₹4,000 builder order, "too much
          to ask". Ready-made plans now come first, and the builder is folded
          behind "Customise your own" (it opens by itself for links to #build). */}
      <section className="px-5 pt-6 sm:pt-7" data-cf-section="hero">
        <div className="mx-auto w-full max-w-[1180px] 2xl:max-w-[1400px]">
          <h1 className="cf-head text-[26px] leading-[1.15] text-ink sm:text-[34px]">
            Pricing
          </h1>
          <p className="mt-2 text-[15px] leading-6 text-ink-2 sm:text-[16px]">
            {cardNames ? `${cardNames} Windows workstations` : "GPU Windows workstations"} with Blender, D5, Twinmotion and Unreal installed
            {adhocLabel ? `, ${adhocLabel} an hour` : ""}, {usdView ? "no GST" : "GST included"}, billed per minute.
            {warmUp ? ` New accounts can start with ${WARM_UP_NAME}: ${starterHeadline(warmUp, currency)}.` : ""}
            {usdView ? ` ${USD_PAY_LINE}` : ""}
          </p>
        </div>
      </section>

      {/* The anchors of the sections this band replaced (23 Dec 2026). */}
      <span id="starter-offer" className="block scroll-mt-20" aria-hidden />
      <span id="project-pack" className="block scroll-mt-20" aria-hidden />
      <span id="passes" className="block scroll-mt-20" aria-hidden />
      <CuratedPlansStrip
        id="plans"
        card={rateCard}
        currency={currency}
        where="pricing"
        allHref={null}
        wrapClass="mx-auto w-full max-w-[1220px] px-5 2xl:max-w-[1440px]"
        className="mt-5! sm:mt-6!"
        starFirst
        title={<>Start with a <span className="cf-hl-marker">ready-made plan</span></>}
        sub={<>Pay once. On a plan with a disk, your setup stays on it while the plan runs. {usdView ? "No GST." : "GST included."}</>}
      />

      {builderData ? (
        <section id="build" className="scroll-mt-24 px-5 pt-6" data-cf-section="builder" aria-label="Customise your workstation">
          <div className="mx-auto w-full max-w-[1180px] 2xl:max-w-[1400px]">
            <CustomiseToggle cards={cardChoice}>
              {/* Signed in, Pay opens the top-up dialog here; signed out, it is
                  the sign-up CTA. Bala's workflow reel sits on the left from
                  1280 px (owner, 1 Dec 2026). */}
              <PayBuilder
                data={builderData}
                where="pricing_builder"
                layout={{ heading: null, stickyBar: "fixed", reel: { where: "pricing_builder", large: true } }}
              />
            </CustomiseToggle>
          </div>
        </section>
      ) : null}

      <div id="gpu-workstations" className="scroll-mt-20" />

      <div className="px-5 pt-3">
        <div className="mx-auto w-full max-w-[1180px] 2xl:max-w-[1400px]">
          <OfferLadder card={rateCard} currency={currency} />
        </div>
      </div>

      {/* "Pay for the minutes you use" (a session meter and two rate bars) sat
          here until 1 Dec 2026. Per-minute billing is already said in the page
          header, the builder and the GPU list, and the pay-as-you-go against
          team-plan comparison is the two cards below. */}

      {/* 23 Dec 2026 (owner: "pricing is double"): The Warm-up, The Side Project and
          the passes each had a second, full-size section here, under the tiles
          that already sell them. Each plan now appears once, as its tile in the
          band at the top, which carries the old sections' terms under "More
          details". The old anchors (#plans, #starter-offer, #project-pack,
          #passes) sit on the band, so every link still lands on the plans. */}

      {usdView ? (
        <PricingSection
          currency="USD"
          adhocRate={adhocLabel}
          storage={storage}
          billingNote={billingPoints(rateCard, "USD")}
          perMinute={perMinuteRate(rateCard, "USD")}
          example={sessionCostExample(rateCard, 20, "USD")}
          usdTopup={usd}
          intro={intro}
          bestOverage={bestOverageRateUsd(rateCard)}
          entryPlanFee={entryPlanFeeUsd(rateCard)}
          storageRate={formatMoney(usd.storage_rate_per_tb_month, "USD")}
          planGpus={planNames}
        />
      ) : (
        <PricingSection
          adhocRate={adhocLabel}
          storage={storage}
          billingNote={billingPoints(rateCard)}
          bestOverage={bestOverageRate(rateCard)}
          entryPlanFee={entryPlanFee(rateCard)}
          storageRate={storageRatePerTb(rateCard)}
          perMinute={perMinuteRate(rateCard)}
          example={sessionCostExample(rateCard)}
          commitmentCheaper={commitmentIsCheaper(rateCard)}
          intro={intro}
          effectiveFrom={effectiveFrom}
          planGpus={planNames}
        />
      )}

      {/* The decorative cafe photograph that closed the page went 1 Dec 2026:
          it added most of a screen between the prices and the questions. */}
      <ExplainerFaq
        storage={storage}
        intro={intro}
        adhocRate={adhocLabel}
        currency={currency}
        pack={packOfferFor(rateCard?.project_pack, currency)}
        storageRate={storageRatePerTb(rateCard, currency) ?? undefined}
        columns
      />

      <div className="cf-page px-5 pb-6">
        <PageByline path="/pricing" className="text-ink-3" />
      </div>
    </main>
    </PlanBuyProvider>
  );
}
