/**
 * Structured-data helpers shared by the landing pages.
 *
 * BreadcrumbList is emitted per page rather than from the layout because only
 * the page knows where it sits. The trail is always Home -> (section) -> page,
 * written as site-relative paths and resolved against SITE here, so a page
 * cannot emit an apex or http:// URL by accident (the canonical host is www).
 */

import { gpuSpecLine, hourlyValue, publicGpus, usdHourlyValue, type RateCard } from "@/lib/rate-card";
import { plainAnswer } from "@/lib/faq-text";
import { SOFTWARE_FACTS } from "@/lib/software-facts";

export const SITE = "https://www.coreframecloud.com";

export type Crumb = { name: string; path: string };

export function breadcrumbList(trail: Crumb[]) {
  const full: Crumb[] = [{ name: "Home", path: "/" }, ...trail];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: full.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: c.path === "/" ? SITE : `${SITE}${c.path}`,
    })),
  };
}

export function faqPage(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      // Pointer answers ("Lead.\n- point") go out as one plain paragraph.
      acceptedAnswer: { "@type": "Answer", text: plainAnswer(f.a) },
    })),
  };
}

/**
 * The site-wide share image (app/opengraph-image.tsx), for pages that set
 * their own `openGraph`. Next replaces an inherited openGraph object rather
 * than merging it, and a page-level openGraph without `images` drops the
 * file-based image too -- which is how the D5, iRender, VRAM and every
 * /software page shipped with no og:image at all.
 */
export const OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Coreframe Cloud: Windows GPU workstations, rented by the minute",
};

/** The Organization node in the layout's @graph; every page's schema points at it. */
export const ORG_ID = `${SITE}/#organization`;

const INDIA = { "@type": "Country", name: "IN" } as const;

/**
 * The same thing for sale in both currencies (SEO review 18 Oct 2026, T2):
 * an INR Offer eligible in India, GST included unless said otherwise, and a
 * USD Offer for everywhere else, never GST. Crawlers read the page from the
 * US and used to see one currency only; with both Offers every crawler gets
 * the same structured data whatever copy of the page it was served.
 */
export function regionalOffers(o: {
  name: string;
  inr: number;
  /** Null when there is no dollar price for this item (a ladder GPU an older
   *  API publishes no `usd_hourly_rate` for): only the INR Offer is emitted. */
  usd: number | null;
  url: string;
  description?: string;
  /** Default true. Verified is quoted "+ GST", so it passes false. */
  inrTaxIncluded?: boolean;
  /** A "from" price: adds a PriceSpecification with minPrice. */
  from?: boolean;
  /** Per month, per hour...: adds a UnitPriceSpecification. */
  unit?: { unitText: string; billingDuration?: string };
}) {
  const one = (price: number, currency: "INR" | "USD", vat: boolean) => ({
    "@type": "Offer",
    name: o.name,
    url: o.url,
    price: String(price),
    priceCurrency: currency,
    ...(o.description ? { description: o.description } : {}),
    ...(currency === "INR"
      ? { eligibleRegion: INDIA }
      : { eligibleRegion: { "@type": "Place", name: "Worldwide" }, ineligibleRegion: INDIA }),
    ...(o.from || o.unit
      ? {
          priceSpecification: {
            "@type": o.unit ? "UnitPriceSpecification" : "PriceSpecification",
            ...(o.from ? { minPrice: price } : { price }),
            priceCurrency: currency,
            valueAddedTaxIncluded: vat,
            ...(o.unit ? { unitText: o.unit.unitText } : {}),
            ...(o.unit?.billingDuration ? { billingDuration: o.unit.billingDuration } : {}),
          },
        }
      : {}),
    valueAddedTaxIncluded: vat,
  });
  return [
    one(o.inr, "INR", o.inrTaxIncluded ?? true),
    ...(o.usd != null && o.usd > 0 ? [one(o.usd, "USD", false)] : []),
  ];
}

/**
 * One Offer pair per public GPU on the ladder (owner, 21 Oct 2026), from the
 * rate card: never a typed GPU name or price. Empty when the control plane
 * is unreachable, so a Service node is emitted without offers rather than
 * with a stale one.
 */
export function gpuLadderOffers(card: RateCard | null, url: string) {
  return publicGpus(card).flatMap((g) => {
    const inr = hourlyValue(g, "INR", card);
    if (inr == null) return [];
    return regionalOffers({
      name: `${g.name} workstation, per GPU-hour`,
      inr: Math.round(inr),
      usd: usdHourlyValue(g, card),
      url,
      description: gpuSpecLine(g),
      unit: { unitText: "GPU-hour" },
    });
  });
}

/** areaServed for a service sold in India and abroad. */
export const AREA_SERVED_WORLD = [
  { "@type": "Country", name: "India" },
  { "@type": "Place", name: "Worldwide" },
];

/**
 * The Service node for one software landing page (SEO plan, 22 Oct 2026).
 *
 * Every /software page and the D5, Lumion and Enscape pages carried FAQPage
 * and BreadcrumbList but nothing that said WHAT is for sale on the page, so a
 * search engine saw a FAQ about D5 Render rather than a GPU workstation
 * rental for D5 Render. This node names the service, points `provider` at the
 * Organization in the layout, carries the live GPU ladder as regional Offers
 * (never a typed price) and names the application through `about`, which is
 * what ties the page to the product entity people search for.
 */
export function softwareServiceLd(o: {
  slug: string;
  path: string;
  name: string;
  description: string;
  card: RateCard | null;
}) {
  const facts = SOFTWARE_FACTS[o.slug];
  const url = `${SITE}${o.path}`;
  const offers = gpuLadderOffers(o.card, url);
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: o.name,
    serviceType: "Cloud GPU workstation rental",
    category: "Cloud computing",
    url,
    description: o.description,
    provider: { "@id": ORG_ID },
    brand: { "@type": "Brand", name: "Coreframe Cloud" },
    areaServed: AREA_SERVED_WORLD,
    ...(facts
      ? {
          about: {
            "@type": "SoftwareApplication",
            name: facts.app,
            ...(facts.vendorUrl ? { url: facts.vendorUrl } : {}),
            applicationCategory: "DesignApplication",
            operatingSystem: "Windows",
          },
        }
      : {}),
    ...(offers.length ? { offers } : {}),
  };
}

/** HowTo from plain steps (name + text). */
export function howTo(name: string, steps: { title: string; body: string }[], extra: object = {}) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name,
    ...extra,
    step: steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: s.body })),
  };
}
