import { PageByline } from "@/components/seo/page-byline";
import type { Metadata } from "next";
import { ViewContent } from "@/components/analytics/view-content";
import { JsonLd } from "@/components/seo/json-ld";
import { ORG_ID, SITE, breadcrumbList, gpuLadderOffers } from "@/lib/seo";
import { GpuLadder } from "@/components/pricing/gpu-ladder";
import { BlockPasses } from "@/components/pricing/block-passes";
import { OfferLadder } from "@/components/pricing/offer-ladder";
import { PayBuilder } from "@/components/pricing/pay-builder";
import { visitorBuilderData } from "@/lib/offer-ladder";
import { PricingSection } from "@/components/home/pricing-section";
import { ExplainerFaq } from "@/components/home/explainer-faq";
import { BillingMeter } from "@/components/visuals/billing-meter";
import { RateBars } from "@/components/visuals/diagrams";
import { GenImage } from "@/components/visuals/media";
import {
  getRateCard,
  worldwidePriceFaq,
  adhocRate as adhocRateFrom,
  introOfferFor,
  billingSentence,
  bestOverageRate,
  bestOverageRateUsd,
  entryPlanFeeUsd,
  entryPlanFee,
  storageRatePerTb,
  perMinuteRate,
  sessionCostExample,
  commitmentIsCheaper,
  adhocRateValue,
  lowestPublishedHourly,
  planStorageIsFree,
  rupees,
  otherCurrencyLine,
  taxWords,
  publicGpus,
} from "@/lib/rate-card";
import { storageTerms } from "@/lib/storage-terms";
import { formatMoney, usdRates, type Currency } from "@/lib/money";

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
  const storage = storageTerms(rateCard);
  // Rate bars: pay-as-you-go against the lowest plan rate, both from the card.
  const adhocNum = adhocRateValue(rateCard, currency);
  // Plans compared on what an included hour actually costs (the rate card's
  // effective_included_hourly_rupees), not the extra-hour rate.
  const lowest = lowestPublishedHourly(rateCard);
  const lowestPlan = lowest ? (rateCard?.plans ?? []).find((pl) => pl.name === lowest.planName) : undefined;
  const effectiveFrom = lowest ? { ...lowest, storageFree: lowestPlan ? planStorageIsFree(lowestPlan) : false } : null;
  // The included-hour comparison is a rupee figure; the USD view lists the
  // plans' dollar fee and overage rate instead.
  // Only drawn while committing is actually cheaper than the "from" rate (it
  // is not once a GPU cheaper than any plan's included hour is public).
  const rateBars =
    !usdView && adhocNum && effectiveFrom && commitmentIsCheaper(rateCard)
      ? [
          { label: "Pay as you go, per hour", value: rupees(adhocNum), ratio: 1 },
          {
            label: `Team plans, per included hour from (${effectiveFrom.planName})`,
            value: `≈ ${rupees(effectiveFrom.rupees)}`,
            ratio: effectiveFrom.rupees / adhocNum,
          },
        ]
      : [];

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
    ],
  };

  return (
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
      <section className="px-5 pt-6 sm:pt-7" data-cf-section="hero">
        <div className="mx-auto w-full max-w-[1180px]">
          <h1 className="font-heading text-[26px] leading-[1.15] font-medium tracking-[-0.015em] text-ink sm:text-[34px]">
            Build your workstation
          </h1>
          <p className="mt-1.5 text-[15px] leading-6 text-ink-2 sm:text-[16px]">
            {adhocLabel ? `GPU workstations ${adhocLabel} an hour, ` : "GPU workstations "}
            {usdView ? "no GST" : "GST included"}, billed per minute. Pay here, then start in the Connect app.
          </p>
        </div>
      </section>

      {builderData ? (
        <section id="build" className="scroll-mt-24 px-5 pt-4" data-cf-section="builder" aria-label="Build your workstation">
          <div className="mx-auto w-full max-w-[1180px]">
            {/* Signed in, Pay opens the top-up dialog here; signed out, it is
                the sign-up CTA. Bala's workflow reel sits on the left from
                1280 px (owner, 1 Dec 2026). */}
            <PayBuilder
              data={builderData}
              where="pricing_builder"
              layout={{ heading: null, stickyBar: "fixed", reel: { where: "pricing_builder" } }}
            />
          </div>
        </section>
      ) : null}

      <div id="gpu-workstations" className="scroll-mt-20" />

      {/* The GPU list: each row's Choose selects that card in the builder
          above and scrolls back to it (one way to pay, owner 1 Dec 2026). */}
      <section className="cf-section px-5 pb-0" data-cf-section="ladder">
        <div className="cf-wide">
          <p className="text-[11.5px] font-semibold tracking-[0.12em] text-ink-2 uppercase">Pick your GPU</p>
          <h2 className="cf-section-title mt-3">
            {ladderCount > 1 ? "One workstation, your choice of GPU." : "The workstation."}
          </h2>
          <p className="cf-section-copy mt-3 max-w-[40rem]">
            {ladderCount > 1
              ? `Every workstation is a full Windows desktop streamed to your laptop, with the applications installed, that you drive yourself through the Connect app; it is not a Linux server you SSH into. Pick the GPU for the job. Per GPU-hour, ${taxWords(currency)}, billed per minute.`
              : `A full Windows desktop streamed to your laptop, with the applications installed, that you drive yourself; not a Linux server you SSH into. Per GPU-hour, ${taxWords(currency)}, billed per minute.`}
          </p>
          <div className="mt-7">
            <GpuLadder card={rateCard} currency={currency} choose licence="full" />
          </div>
          <p className="mt-4 text-[14px] leading-6 text-ink-2">{otherCurrencyLine(currency)}</p>
        </div>
      </section>

      {/* The billing idea as motion, not a paragraph: a session meter at the
          live rate, the two rates side by side, and a generated scene. */}
      <section className="cf-section px-5">
        <div className="cf-wide grid items-center gap-8 lg:grid-cols-2">
          <BillingMeter ratePerHour={adhocNum} currency={currency} />
          <div>
            <p className="text-[11.5px] font-semibold tracking-[0.12em] text-ink-2 uppercase">GPU workstations</p>
            <h2 className="cf-section-title mt-3">Pay for the minutes you use.</h2>
            <p className="cf-section-copy mt-3">End the session and billing stops.</p>
            {rateBars.length ? <div className="mt-7"><RateBars rows={rateBars} /></div> : null}
          </div>
        </div>
      </section>

      {/* Day, week and month passes (gpu-product-1110, item 5): only while the
          rate card carries block_bookings, in this page's currency only. */}
      <BlockPasses card={rateCard} currency={currency} />

      {/* The offer ladder (owner, 1 Dec 2026), below the builder and the GPU
          list: it must never sit above the builder. */}
      <OfferLadder card={rateCard} currency={currency} className="cf-section px-5 pt-0 pb-0" />

      {usdView ? (
        <PricingSection
          currency="USD"
          adhocRate={adhocLabel}
          storage={storage}
          billingNote={
            rateCard?.billing_granularity === "per_minute"
              ? billingSentence(rateCard)
              : "Billed for the time your session actually runs."
          }
          perMinute={perMinuteRate(rateCard, "USD")}
          example={sessionCostExample(rateCard, 20, "USD")}
          usdTopup={usd}
          intro={intro}
          bestOverage={bestOverageRateUsd(rateCard)}
          entryPlanFee={entryPlanFeeUsd(rateCard)}
          storageRate={formatMoney(usd.storage_rate_per_tb_month, "USD")}
        />
      ) : (
        <PricingSection
          adhocRate={adhocLabel}
          storage={storage}
          billingNote={billingSentence(rateCard)}
          bestOverage={bestOverageRate(rateCard)}
          entryPlanFee={entryPlanFee(rateCard)}
          storageRate={storageRatePerTb(rateCard)}
          perMinute={perMinuteRate(rateCard)}
          example={sessionCostExample(rateCard)}
          commitmentCheaper={commitmentIsCheaper(rateCard)}
          intro={intro}
          effectiveFrom={effectiveFrom}
        />
      )}

      <div className="cf-rule" />

      <section className="cf-section px-5 pb-0">
        <div className="cf-wide">
          <GenImage
            src="/visuals/gen-designer-cafe-laptop-16x9.webp"
            alt="An interior designer working on a laptop in a cafe"
            width={1600}
            height={914}
            sizes="(max-width: 960px) 100vw, 960px"
            parallax
          />
        </div>
      </section>

      <div className="cf-wide px-5 pt-6">
        <PageByline path="/pricing" className="text-ink-3" />
      </div>

      <ExplainerFaq storage={storage} intro={intro} adhocRate={adhocLabel} currency={currency} worldwide={worldwidePriceFaq(rateCard, currency)} />
    </main>
  );
}
