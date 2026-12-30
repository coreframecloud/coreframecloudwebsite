import type { Metadata } from "next";
import { Inter, Newsreader, Geist, Geist_Mono } from "next/font/google";

/**
 * One type system for the whole site (owner, 30 Dec 2026: "everything, text,
 * headings and everything should be following a proper design language").
 * The sign-up flow's pair, now everywhere:
 * - Newsreader (serif, 400) for display headings only, never below ~28px:
 *   the font-serif utility and the .cf-head class in globals.css.
 * - Geist for everything else: body, nav, buttons, labels, prices, small
 *   headings (font-sans, font-heading).
 * - Geist Mono only for genuine code: checksums, codes, drive letters (font-mono).
 * - Inter is kept for the footer alone (owner likes it as it is), not preloaded.
 *
 * next/font self-hosts these at build time, so there is no render-blocking
 * request to fonts.googleapis.com and no layout shift. The CSS variables are
 * consumed by @theme in globals.css (--font-sans / --font-heading /
 * --font-serif / --font-mono) and by app/flow.css.
 */
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
  preload: false,
});

/**
 * Newsreader + Geist (owner, 30 Dec 2026: final). Both PRELOADED: the
 * headings and every line of body copy use them, and a title that jumps from
 * a fallback serif reads as broken. One file each (Newsreader 400; Geist is
 * variable).
 */
const newsreader = Newsreader({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-newsreader",
  display: "swap",
  preload: true,
});
const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
  preload: true,
});

/** Geist's mono cut, for code-like strings only. Not preloaded: few pages show any. */
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
  preload: false,
});
import { COMPANY_MAPS_URL, COMPANY_YOUTUBE_URL, COMPANY_INSTAGRAM_URL, COMPANY_LINKEDIN_URL, COMPANY_SAASHUB_URL, COMPANY_CRUNCHBASE_URL, COMPANY_G2_URL } from "@/lib/company";
import { AttributionCapture } from "@/components/attribution-capture";
import CouponCatcher from "@/components/wallet/coupon-catcher";
import { WhatsAppClickTracker } from "@/components/analytics/whatsapp-click-tracker";
import { WebEvents } from "@/components/analytics/web-events";
import { ConsentedTags } from "@/components/analytics/consented-tags";
import { LayoutJsonLd } from "@/components/seo/layout-json-ld";
import { DESCRIPTION_KEY } from "@/lib/json-ld-currency";
import { WhatsAppButton } from "@/components/home/whatsapp-button";
import { ConsentBanner } from "@/components/consent/consent-banner";
import "./globals.css";
import { SiteHeader } from "@/components/home/site-header";
import { WarmUpBar } from "@/components/layout/warm-up-bar";
import { starterOfferFor } from "@/lib/starter-offer";
import { BareOnLanding, FloatOffOnSignup, NoFooterOnAdPages } from "@/components/layout/bare-on-landing";
import { SiteFooter } from "@/components/home/site-footer";
import { ScrollReveal } from "@/components/scroll-reveal";
import { UiSounds } from "@/components/ui-sounds";
import { getIntroOffer, getUsdIntroOffer, hoursLabel, getRateCard, ladderRanges, planTiers } from "@/lib/rate-card";
import { gpuLadderOffers } from "@/lib/seo";

/*
 * The ad and analytics tags (and their ids) live in
 * components/analytics/consented-tags.tsx, the consent regions in
 * lib/page-policy.ts (8 Dec 2026).
 *
 * THIS LAYOUT READS NOTHING FROM THE REQUEST (8 Dec 2026). No headers(), no
 * cookies(), no nonce: any of them makes every page of the site render per
 * request, which used up Vercel's CPU budget. Marketing pages are
 * prerendered; the strict pages (lib/page-policy.ts) opt into per-request
 * rendering themselves. What used to come from the request now comes from
 * the route (the page's currency: components/layout/page-currency.tsx) or
 * from the browser (the visitor's country, for consent: the cf_country cookie
 * from proxy.ts).
 */

export const metadata: Metadata = {
  metadataBase: new URL("https://www.coreframecloud.com"),
  title: {
    default: "Coreframe Cloud: Render Faster, Get Your Time Back",
    template: "%s | Coreframe Cloud",
  },
  description:
    "Render faster. Get your time back. A cloud GPU workstation with Windows, an RTX GPU and your design software ready, from any laptop, billed per minute. Data in India.",
  keywords: [
    "how to speed up my render",
    "render faster",
    "cloud virtual workstation",
    "ready-to-use Windows cloud workstation",
    "remote GPU workstation",
    "faster D5 Render cloud India",
    "cloud GPU workstation India",
    "cloud virtual workstation India",
    "virtual workstation with GPU",
    "RTX rendering cloud India",
    "Lumion cloud GPU India",
    "Enscape cloud rendering India",
    "GPU workstation rent India",
    "cloud render farm India",
  ],
  // Meta Business domain verification (business 1473783351254331, domain id 883377961527807,
  // 12 Oct 2026). Must stay in the server-rendered <head>; removing it un-verifies the domain.
  verification: {
    other: { "facebook-domain-verification": "tl593t712tlvnsxy8dcfr223zas7lt" },
  },
  // Google Discover (5 Dec 2026): Discover shows a page with a large image only when the page
  // allows large previews. A page that sets its own `robots` (noindex pages, drafts) replaces this
  // object, which is fine: those pages are not meant for Discover anyway.
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  // No canonical here on purpose. A layout-level canonical of "/" is inherited
  // by every page that does not set its own, which told Google that /solutions
  // and /request-demo were copies of the homepage. Each page sets its own.
  icons: {
    icon: [
      { url: "/favicon.ico", rel: "icon", sizes: "48x48" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: ["/favicon.ico"],
  },
  // The share image is app/opengraph-image.tsx (1200x630). It is a file
  // convention, so it reaches every route -- including the pages that set
  // their own `openGraph` object, which used to replace this one and leave
  // them with no image at all.
  openGraph: {
    title: "Coreframe Cloud: render faster, get your time back",
    description:
      "Running out of time? Render on a cloud GPU workstation: a Windows desktop with an RTX GPU and your design software installed, from any laptop, billed per minute. Hosted in India; customers worldwide.",
    url: "https://www.coreframecloud.com",
    siteName: "Coreframe Cloud",
    locale: "en_IN",
    type: "website",
  },
  // summary_large_image with no explicit image: X falls back to og:image.
  // The old description ("managed AI infrastructure") described a product
  // Coreframe does not sell.
  twitter: {
    card: "summary_large_image",
    title: "Coreframe Cloud: render faster, get your time back",
    description:
      "Running out of time? Render on a cloud GPU workstation with your design software ready, from any laptop, billed per minute. Hosted in India; customers worldwide.",
  },
  other: {
    "contact:email": "support@coreframecloud.com",
  },
};

/**
 * Async because the Service node's offers must come from the live rate card.
 *
 * They used to be three hardcoded Offer nodes — ₹399/GPU-hour, ₹19,000/month
 * and ₹1,999/TB — emitted on EVERY page of the site. Structured data is the
 * worst place to carry a stale price: Google reads it as a machine-readable
 * commitment, shows it in results, and answer engines quote it verbatim, so a
 * price change in the admin panel would have left the rest of the internet
 * repeating the old number long after the pages themselves were corrected.
 *
 * When the control plane is unreachable the Service node is emitted with no
 * `offers` at all. A service without a published price is ordinary and valid;
 * a service with the wrong published price is a quote we might not honour.
 */
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const rateCard = await getRateCard();
  const tiers = planTiers(rateCard);
  const storagePerTb = rateCard?.storage_rate_rupees_per_tb_month ?? null;
  const intro = getIntroOffer(rateCard);
  const introUsd = getUsdIntroOffer(rateCard);

  const offers = [
    // One Offer pair (INR in India, USD elsewhere) per public GPU on the
    // ladder (owner, 21 Oct 2026), each with its own dollar rate.
    ...gpuLadderOffers(rateCard, "https://www.coreframecloud.com/pricing"),
    // Every published tier, not just the cheapest: "how much is the monthly
    // plan" has as many answers as there are tiers, and an engine given one
    // will quote it for all of them.
    ...tiers.map((t) => ({
      "@type": "Offer",
      name: `Monthly plan: ${t.name}`,
      ...(t.included_gpu_hours
        ? { description: `${t.included_gpu_hours} GPU-hours included per month.` }
        : {}),
      price: String(Math.round(t.monthly_fee_rupees)),
      priceCurrency: "INR",
      valueAddedTaxIncluded: true,
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: String(Math.round(t.monthly_fee_rupees)),
        priceCurrency: "INR",
        valueAddedTaxIncluded: true,
        unitText: "month",
      },
    })),
    storagePerTb != null && storagePerTb > 0 && {
      "@type": "Offer",
      name: "Persistent NAS storage",
      price: String(Math.round(storagePerTb)),
      priceCurrency: "INR",
      valueAddedTaxIncluded: true,
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: String(Math.round(storagePerTb)),
        priceCurrency: "INR",
        valueAddedTaxIncluded: true,
        unitText: "TB per month",
      },
    },
    // The intro offers, each only while the control plane publishes it: the
    // rupee one for accounts billed in India, the dollar one (usd.intro_offer,
    // owner 18 Oct 2026) everywhere else. The text names an amount only in the
    // page's own currency (one currency per visitor, 18 Oct 2026): both texts
    // are in introTexts below, and LayoutJsonLd picks by the page's route.
    // The Warm-up (owner, 27 Dec 2026): the entry offer for new accounts, ahead of the intro top-up.
    ...(["INR", "USD"] as const).map((cur) => {
      const w = starterOfferFor(rateCard?.starter_offer, cur);
      if (!w || !w.on_sale) return null;
      return {
        "@type": "Offer",
        name: `The Warm-up: ${w.minutes} minutes on ${w.gpu_name}${w.disk_included && w.disk_gb ? ` + own ${w.disk_gb} GB disk for ${w.days} days` : ""}`,
        description: `Once per new account, used within ${w.days} days.`,
        ...(cur === "INR"
          ? { eligibleRegion: { "@type": "Country", name: "IN" } }
          : { eligibleRegion: { "@type": "Place", name: "Worldwide" }, ineligibleRegion: { "@type": "Country", name: "IN" } }),
        price: String(w.price),
        priceCurrency: cur,
        valueAddedTaxIncluded: cur === "INR",
      };
    }),
    intro && {
      "@type": "Offer",
      name: `Intro offer: first top-up, ${hoursLabel(intro.hours)}${intro.gpuName ? ` of ${intro.gpuName}` : ""}`,
      [DESCRIPTION_KEY]: "intro",
      eligibleRegion: { "@type": "Country", name: "IN" },
      price: String(Math.round(intro.price)),
      priceCurrency: "INR",
      valueAddedTaxIncluded: true,
    },
    introUsd && {
      "@type": "Offer",
      name: `Intro offer: first top-up, ${hoursLabel(introUsd.hours)}${introUsd.gpuName ? ` of ${introUsd.gpuName}` : ""}`,
      [DESCRIPTION_KEY]: "introUsd",
      eligibleRegion: { "@type": "Place", name: "Worldwide" },
      ineligibleRegion: { "@type": "Country", name: "IN" },
      price: String(introUsd.price),
      priceCurrency: "USD",
      valueAddedTaxIncluded: false,
    },
  ]
    .filter(Boolean)
    .map((o) => ({ ...(o as object), url: "https://www.coreframecloud.com/pricing" }));

  const introValid = intro?.validityDays ? `, valid ${intro.validityDays} days` : "";
  const introUsdValid = introUsd?.validityDays ? `, valid ${introUsd.validityDays} days` : "";
  const introTexts: Record<"INR" | "USD", Record<string, string>> = { INR: {}, USD: {} };
  if (intro) {
    introTexts.INR.intro = `First wallet top-up of ${intro.price} INR buys ${hoursLabel(intro.hours)} of GPU time${introValid}. One per customer.`;
    introTexts.USD.intro = `For accounts billed in India: the first wallet top-up buys ${hoursLabel(intro.hours)} of GPU time${introValid}. One per customer.`;
  }
  if (introUsd) {
    introTexts.INR.introUsd = `For accounts billed outside India: the first wallet top-up buys ${hoursLabel(introUsd.hours)} of GPU time${introUsdValid}. One per customer.`;
    introTexts.USD.introUsd = `First wallet top-up of ${introUsd.price} USD buys ${hoursLabel(introUsd.hours)} of GPU time, no GST${introUsdValid}. One per customer.`;
  }

  const ladder = ladderRanges(rateCard);
  const serviceDescription =
    `On-demand Windows GPU workstations${ladder ? ` (${ladder.gpu}, ${ladder.vram} VRAM)` : " with dedicated NVIDIA RTX GPUs"} for ` +
    "D5 Render, Lumion, Enscape, 3ds Max, Blender and Unreal Engine, hosted in a Tier II data centre in India; " +
    "all customer data stays in India. Billed per minute of actual use. Prices in INR with GST for India, in USD " +
    "without GST elsewhere.";

  return (
    <html
      lang="en-IN"
      className={`${inter.variable} ${newsreader.variable} ${geist.variable} ${geistMono.variable}`}
    >
      <head>
        {/* The blog feed (GEO check 18 Oct 2026), on every page so it is found from anywhere. */}
        <link rel="alternate" type="application/rss+xml" title="Coreframe Cloud blog" href="/blog/rss.xml" />
      </head>
      <body className="flex min-h-dvh flex-col bg-paper text-ink antialiased">
        {/* Account-dependent buttons wait, hidden, for the browser to know who
            is here (components/ui/account-link.tsx). Without scripts nobody
            is signed in, so they are simply shown. */}
        <noscript>
          <style>{".cf-auth-pending{visibility:visible!important}"}</style>
        </noscript>
        {/* The cookie prompt (10 Nov 2026; centred prompt since 26 Nov 2026).
            First in the DOM so it is the first Tab stop on every page. */}
        <ConsentBanner />
        {/* Google (GA4 + Ads), Meta pixel, Clarity: nothing loads before
            consent (or the India default). Was a nonced inline script until
            8 Dec 2026; see the component for why it moved. */}
        <ConsentedTags />

        {/* Structured data — Organisation (not LocalBusiness: owner, 1 Nov 2026, AEO plan A3) */}
        <LayoutJsonLd
          texts={introTexts}
          graph={{
              "@context": "https://schema.org",
              "@graph": [
                {
                  /**
                   * Organization only (AEO plan, 1 Nov 2026, A3). Typed as a
                   * LocalBusiness, with India first in areaServed and a
                   * rupee priceRange, answer engines read a regional shop.
                   * The registered address stays: that is normal for a
                   * company. areaServed is Worldwide only (India is in it).
                   */
                  "@type": "Organization",
                  "@id": "https://www.coreframecloud.com/#organization",
                  /**
                   * BRAND NAME FIRST, legal name beside it.
                   *
                   * "Coreframe Cloud" is what people type and what assistants
                   * are asked about; the Pvt Ltd name is what the GSTIN and the
                   * invoices carry. Schema has slots for both, and a GEO check
                   * on 20 Sep 2026 found "what is Coreframe Cloud" returning
                   * CloudFrame, Coreframe Technologies, Coreframesolutions,
                   * CoreFrame Studio and a PyPI package -- five other entities
                   * and not us. disambiguatingDescription exists for exactly
                   * that, and the identifiers below are the part no
                   * same-named company can copy.
                   */
                  name: "Coreframe Cloud",
                  legalName: "Coreframe Compute Labs Private Limited",
                  alternateName: ["Coreframe", "Coreframe Compute Labs"],
                  disambiguatingDescription:
                    "Coreframe Cloud is the cloud virtual workstation service operated by Coreframe Compute Labs Private Limited, India (CIN U63119KA2026PTC220789). It is unrelated to CloudFrame, Coreframe Technologies, Coreframe Solutions, CoreFrame Studio, or the coreframe package on PyPI.",
                  url: "https://www.coreframecloud.com",
                  logo: "https://www.coreframecloud.com/icon.png",
                  /**
                   * hasMap is what actually TAGS the Google Business Profile.
                   * The same URL is in sameAs below, but sameAs only says
                   * "this profile is also us" — it is an identity claim about
                   * a page. hasMap says "this is the map of this place",
                   * which is what a local result, a map pack and an assistant
                   * answering "where are they" read.
                   *
                   * No `geo` block: latitude and longitude would have to be
                   * measured, and a coordinate guessed from an address is
                   * worse than none — it puts a pin on the wrong building
                   * with full confidence.
                   */
                  hasMap: COMPANY_MAPS_URL,
                  description:
                    "Coreframe Cloud provides ready-to-work cloud virtual workstations worldwide: a Windows desktop with an NVIDIA RTX GPU and design software preinstalled, streamed through the Coreframe Cloud Connect app and billed per minute. Workstations are hosted in a Tier II data centre in India, and all customer data stays in India.",
                  slogan: "Render faster. Get your time back.",
                  currenciesAccepted: "INR, USD",
                  email: "support@coreframecloud.com",
                  address: {
                    "@type": "PostalAddress",
                    streetAddress:
                      "Innov8, Prestige Tech Platina, 11th Floor, No. 32/2, 34/1, Kadubeesanahalli",
                    addressLocality: "Bengaluru",
                    addressRegion: "Karnataka",
                    postalCode: "560087",
                    addressCountry: "IN",
                  },
                  // Worldwide (India is inside it): international cards since
                  // 10 Oct 2026, USD accounts since 15 Oct 2026.
                  areaServed: [{ "@type": "Place", name: "Worldwide" }],
                  foundingDate: "2026",
                  founder: { "@type": "Person", name: "Sowjanya Pandala" },
                  /**
                   * Statutory identifiers. These are the strongest
                   * disambiguation signal available: a CIN resolves to exactly
                   * one company in the MCA register, so anything quoting it is
                   * unambiguously us.
                   */
                  duns: "581644649",
                  identifier: [
                    { "@type": "PropertyValue", propertyID: "CIN", value: "U63119KA2026PTC220789" },
                    { "@type": "PropertyValue", propertyID: "GSTIN", value: "29AANCC8401D1ZO" },
                    { "@type": "PropertyValue", propertyID: "DUNS", value: "581644649" },
                  ],
                  knowsAbout: [
                    "cloud virtual workstation",
                    "cloud GPU workstations",
                    "desktop as a service",
                    "remote GPU workstation",
                    "architectural visualisation",
                    "real-time rendering",
                    "checking DWG drawings for missing dimensions",
                    "NVIDIA RTX workstation GPUs",
                  ],
                  /**
                   * The service (GPU workstations only since 1 Dec 2026: CFD
                   * and Studio are retired from the website).
                   */
                  hasOfferCatalog: {
                    "@type": "OfferCatalog",
                    name: "Coreframe Cloud services",
                    itemListElement: [
                      { "@id": "https://www.coreframecloud.com/#gpu-workstation-service" },
                    ],
                  },
                  /**
                   * Add a profile here only once it exists and resolves. An
                   * URL to a page that 404s is a broken identity claim, which
                   * is worse than an empty list. LinkedIn, YouTube, Crunchbase
                   * and the Google Business Profile go in as they are created.
                   */
                  sameAs: [
                    COMPANY_INSTAGRAM_URL,
                    COMPANY_LINKEDIN_URL,
                    COMPANY_MAPS_URL,
                    COMPANY_YOUTUBE_URL,
                    COMPANY_SAASHUB_URL,
                    COMPANY_CRUNCHBASE_URL,
                    COMPANY_G2_URL,
                  ],
                  contactPoint: [
                    {
                      "@type": "ContactPoint",
                      contactType: "sales",
                      email: "sales@coreframecloud.com",
                          areaServed: "Worldwide",
                      availableLanguage: ["en", "hi", "te", "kn"],
                    },
                    {
                      "@type": "ContactPoint",
                      contactType: "technical support",
                      email: "support@coreframecloud.com",
                      areaServed: "Worldwide",
                      hoursAvailable: {
                        "@type": "OpeningHoursSpecification",
                        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
                        opens: "08:00:00+05:30",
                        closes: "20:00:00+05:30",
                      },
                      description: "Support 8am to 8pm IST. We reply within 3 hours.",
                    },
                  ],
                },
                /**
                 * The Connect client as its own entity (AEO plan A3): the
                 * thing "four clicks" happens in, which answer engines can
                 * attach that claim to. Free download, Windows and Mac.
                 */
                {
                  "@type": "SoftwareApplication",
                  "@id": "https://www.coreframecloud.com/#connect-app",
                  name: "Coreframe Cloud Connect",
                  applicationCategory: "BusinessApplication",
                  operatingSystem: "Windows 10, Windows 11, macOS",
                  url: "https://www.coreframecloud.com/download",
                  description:
                    "The Mac and Windows app that launches a Coreframe cloud virtual workstation in four clicks and streams its desktop to your own computer.",
                  publisher: { "@id": "https://www.coreframecloud.com/#organization" },
                  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
                },
                {
                  "@type": "WebSite",
                  "@id": "https://www.coreframecloud.com/#website",
                  url: "https://www.coreframecloud.com",
                  name: "Coreframe Cloud",
                  alternateName: ["Coreframe", "coreframecloud.com"],
                  inLanguage: "en-IN",
                  publisher: { "@id": "https://www.coreframecloud.com/#organization" },
                },
                {
                  "@type": "Service",
                  "@id": "https://www.coreframecloud.com/#gpu-workstation-service",
                  name: "GPU Workstations",
                  serviceType: "Cloud virtual workstation (Desktop as a Service)",
                  category: "Cloud computing",
                  brand: { "@type": "Brand", name: "Coreframe Cloud" },
                  url: "https://www.coreframecloud.com/pricing",
                  provider: { "@id": "https://www.coreframecloud.com/#organization" },
                  description: serviceDescription,
                  areaServed: [{ "@type": "Place", name: "Worldwide" }],
                  ...(offers.length ? { offers } : {}),
                },
              ],
          }}
        />

        {/* The scrolling promo ticker that sat above the header went on
            1 Dec 2026 (owner). The offer it carried is in the builder's
            receipt and the offers line on every page that sells. */}
        <BareOnLanding>
          {/* The Warm-up offer bar (owner, 27 Dec 2026), for its audience only. */}
          <WarmUpBar
            offers={{
              INR: starterOfferFor(rateCard?.starter_offer, "INR"),
              USD: starterOfferFor(rateCard?.starter_offer, "USD"),
            }}
          />
          <SiteHeader />
        </BareOnLanding>
        <CouponCatcher />
        <AttributionCapture />
        <WebEvents />
        <WhatsAppClickTracker />
        {/* 30 Dec 2026 (gaps review): the page fills the window so the footer
            sits on the bottom edge on short pages, never above a white strip. */}
        <div className="min-w-0 flex-1">{children}</div>
        <NoFooterOnAdPages>
          <SiteFooter />
        </NoFooterOnAdPages>
        <ScrollReveal />
        <UiSounds />

        {/* Floating WhatsApp button — every page except /signup, where it
            covers the terms line. The ad landing pages keep it (owner, 20 Oct). */}
        <FloatOffOnSignup>
        <WhatsAppButton />
        </FloatOffOnSignup>
      </body>
    </html>
  );
}
