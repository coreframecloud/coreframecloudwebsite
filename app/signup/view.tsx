import type { Metadata } from "next";
import type { Currency } from "@/lib/money";
import {
  adhocRateHourly,
  introOfferFor,
  getRateCard,
  hoursLabel,
  introPrice,
  introMoreGpusNote,
  withArticle,
  introOfferShort,
  ladderRanges,
} from "@/lib/rate-card";
import Link from "next/link";
import { CoreframeWordmarkAtlas } from "@/components/brand/coreframe-wordmark-atlas";
import { CookieSettingsLink } from "@/components/consent/consent-banner";
import LoginForm from "../login/login-form";
import { ExplainerVideoButton } from "@/components/video/explainer-video";

/**
 * /signup used to be `redirect("/login")`.
 *
 * Three things were wrong with that, and a paid campaign made all three
 * visible on 19 Sep 2026 — 551 ad clicks, 161 landing page views, 0 signups:
 *
 *  1. The destination was headed "Sign In — Coreframe Cloud". Someone who met
 *     the brand ten seconds ago in an ad is not signing back in.
 *  2. Next's redirect() drops the query string, so every utm_* parameter the ad
 *     carried died on arrival and no signup could ever be attributed to a
 *     campaign. The attribution columns were there; nothing could fill them.
 *  3. The page that answered the ad did not repeat the ad's promise.
 *
 * PAID-FIRST (10 Oct 2026). The free trial and the identity-document check are
 * gone: sign-up is email + a one-time code to the mobile, and paying is the
 * filter. The offer line is the intro offer from the live rate card — never a
 * typed number — and says nothing when the control plane publishes no offer.
 *
 * ONE CURRENCY PER VISITOR (owner, 18 Oct 2026). Rendered twice, like every
 * priced page: /signup in rupees and app/usd/signup in US dollars, which
 * proxy.ts serves to visitors outside India. The dollar copy shows the dollar
 * offer ($20 = 8 hours, owner 18 Oct 2026) only while the API publishes it.
 */

export async function signupMetadata(currency: Currency): Promise<Metadata> {
  const card = await getRateCard();
  const offer = introOfferFor(card, currency);
  const hourly = adhocRateHourly(card, currency);

  // The root layout appends " | Coreframe Cloud" via its title template.
  return {
    title: offer
      ? `Sign up: ${introPrice(offer)} = ${hoursLabel(offer.hours)}${offer.gpuName ? ` on ${withArticle(offer.gpuName)}` : ""}`
      : `Create your Coreframe account`,
    description: offer
      ? `Sign up with your email and mobile, no paperwork. Your first top-up of ${introPrice(offer)} buys ${hoursLabel(offer.hours)}${offer.gpuName ? ` on ${withArticle(offer.gpuName)}` : ""}.${hourly ? ` Billed by the minute, ${hourly} after that.` : " Billed by the minute."}`
      : `Create a Coreframe account and run a GPU workstation from the laptop you already own.${hourly ? ` Billed by the minute, from ${hourly}.` : " Billed by the minute."}`,
    alternates: { canonical: "/signup" },
  };
}

export default async function SignupView({ currency }: { currency: Currency }) {
  const usdView = currency === "USD";
  const card = await getRateCard();
  const intro = introOfferFor(card, currency);
  const hourly = adhocRateHourly(card, currency);
  // "from ₹99/hr" once more than one GPU is public: the bare cheapest rate
  // after the offer would read as the rate for the card the hours are on.
  const fromHourly = (ladderRanges(card)?.count ?? 0) > 1 ? "from " : "";

  const offer = intro
    ? [
        `First top-up ${introOfferShort(intro).main}${introOfferShort(intro).alt ? `, ${introOfferShort(intro).alt}` : ""}`,
        "no paperwork",
        hourly ? `${fromHourly}${hourly} after that${usdView ? ", no GST" : ""}` : null,
      ]
        .filter(Boolean)
        .join(" · ")
    : "Just your email and mobile, no paperwork. Pay by the minute.";

  return (
    <div className="relative min-h-screen text-ink">
      <div className="cf-aurora" />
      <main className="relative flex min-h-[calc(100dvh-5rem)] justify-center px-5 pt-5 pb-10 sm:items-center sm:py-12">
        <div className="w-full max-w-lg">
          {/* The wordmark (27 Nov 2026). This page has no site header, and the
              form's own logo went when the header took it over, so sign-up
              showed no brand at all. 32px, and the one way back to the site. */}
          <Link href="/" aria-label="COREFRAME Home" className="mb-4 inline-flex min-h-11 items-center">
            <CoreframeWordmarkAtlas iconSize={32} animated={false} />
          </Link>
          {/* The offer used to be a box here, above the card. It read well and
              it cost us the campaign: it pushed the email input to 673px on a
              657px viewport, so 87 people landed and none reached the field.
              It is one line under the headline now, rendered from the live
              rate card. Nothing else goes above the form on this page. */}
          <div data-cf-section="signup_form">
            <LoginForm variant="start" offer={offer} />
          </div>

          {/* The 1-minute setup reel (funnel review, owner approved 30 Nov
              2026): the six steps and the questions people ask, under the
              form so nothing moves the email field down. No price in it. */}
          <ExplainerVideoButton video="first" currency={currency} where="signup" label="What happens after sign-up" className="mt-6" />

          {/* The three steps in full, collapsed (27 Nov 2026): the strip in the
              card names them, so the detail waits behind one tap. Still in the
              HTML for search, as <details>. */}
          <details className="cf-acc group cf-glass-inset mt-6 px-5 sm:px-6" data-cf-section="how">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden">
              <h2 className="font-display text-[17px] leading-snug font-medium text-ink">How sign-up works</h2>
              <span aria-hidden className="shrink-0 text-xl leading-none font-light text-ink-3 transition-transform duration-200 group-open:rotate-45">+</span>
            </summary>
            <ol className="space-y-3 text-sm leading-6 text-ink-2">
              <li>
                <b className="font-medium text-ink">1. Your email.</b> We send you a link, so
                there&rsquo;s no password to remember.
              </li>
              <li>
                <b className="font-medium text-ink">2. Your mobile.</b> We send a one-time code
                to confirm it, because Indian regulations (CERT-In) require a verified contact number
                for compute rental. Any country code works.
              </li>
              <li>
                <b className="font-medium text-ink">3. Add funds.</b>{" "}
                {intro
                  ? `Your first top-up of ${introPrice(intro)} buys ${hoursLabel(intro.hours)}${intro.gpuName ? ` of ${intro.gpuName}` : ""}${introMoreGpusNote(intro)}.`
                  : "Top up your wallet and start a session."}{" "}
                {usdView
                  ? "Pay by card in US dollars, with no GST, and the invoice is issued automatically."
                  : "Pay by card, UPI or netbanking (international cards work too), and the invoice is issued automatically."}
              </li>
              <li>
                <b className="font-medium text-ink">4. Download Connect.</b> The Mac and Windows app
                that opens your workstation.
              </li>
            </ol>
            <p className="mt-4 pb-5 text-xs leading-5 text-ink-3">
              You don&rsquo;t upload Aadhaar, a passport or any other ID.
            </p>
          </details>
        </div>
      </main>
      {/* The legal links only, like the /go pages (27 Nov 2026). The full site
          footer put about seventy links under a page with one job: on a phone
          it was four fifths of the page. */}
      <footer className="relative border-t border-rule">
        <div className="mx-auto flex max-w-lg flex-wrap items-center gap-x-5 gap-y-1 px-5 py-4 text-[13px] text-ink-3">
          <span>© {new Date().getFullYear()} Coreframe Compute Labs Private Limited</span>
          <Link href="/privacy-policy" className="inline-flex min-h-11 items-center hover:text-ink">Privacy</Link>
          <Link href="/terms-of-service" className="inline-flex min-h-11 items-center hover:text-ink">Terms</Link>
          <Link href="/refund-policy" className="inline-flex min-h-11 items-center hover:text-ink">Refunds</Link>
          <CookieSettingsLink className="inline-flex min-h-11 items-center hover:text-ink" />
        </div>
      </footer>
    </div>
  );
}
