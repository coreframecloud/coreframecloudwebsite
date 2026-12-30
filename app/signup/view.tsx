import type { Metadata } from "next";
import type { Currency } from "@/lib/money";
import {
  adhocRateHourly,
  introOfferFor,
  getRateCard,
  hoursLabel,
  introPrice,
  withArticle,
  introOfferShort,
  ladderRanges,
} from "@/lib/rate-card";
import { FlowShell } from "@/components/flow/flow-shell";
import LoginForm from "../login/login-form";
import { ExplainerVideo } from "@/components/video/explainer-video";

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

  // One short line (owner, 30 Dec 2026: less copy): the offer, then the rate.
  const offer = intro
    ? `First top-up ${introOfferShort(intro).main}.${hourly ? ` Then ${fromHourly}${hourly}, by the minute${usdView ? ", no GST" : ""}.` : ""}`
    : "Your email and mobile, no paperwork. Pay by the minute.";

  return (
    <FlowShell wide>
      {/* Desktop (owner, 30 Dec 2026): the form on the left and the walkthrough on the right,
          playing and staying in view while they sign up. Phones and tablets: form, video, steps. */}
      <div className="lg:grid lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:items-start lg:gap-x-20">
      {/* Email, then mobile, then the code, then pay (owner, 30 Dec 2026). The
          offer is one line under the title, from the live rate card; nothing
          else goes above the email field on this page. */}
      <div data-cf-section="signup_form" className="lg:col-start-1 lg:row-start-1">
        <LoginForm variant="start" offer={offer} />
      </div>

      {/* The setup reel, under the form so nothing moves the email field down.
          Nobody tapped the thumbnail row (owner, 30 Dec 2026), so it plays
          muted and inline once it scrolls into view and pauses when it leaves
          (reduced motion: poster and a play button), with sound on one tap. */}
      <ExplainerVideo
        video="first"
        currency={currency}
        where="signup"
        className="mt-12 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-start"
        widthClass="max-w-[360px] lg:max-w-none lg:w-[min(500px,calc((100dvh-190px)*0.5625))]"
        fitPhone
        caption="What happens after sign-up · 75 sec"
      />

      {/* The steps in full, collapsed. Still in the HTML for search, as <details>. */}
      <details className="group mt-4 border-t border-[var(--flow-line)] lg:col-start-1 lg:row-start-2 lg:mt-10" data-cf-section="how">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
          <h2 className="text-[14px] leading-5 font-medium text-ink">How sign-up works</h2>
          <span aria-hidden className="shrink-0 text-lg leading-none font-light text-ink-3 transition-transform duration-200 group-open:rotate-45">+</span>
        </summary>
        <ol className="grid gap-3 pb-5 text-[14px] leading-[21px] text-ink-2">
          <li><b className="font-medium text-ink">Email.</b> No password. We send a link to confirm it later, after you pay.</li>
          <li><b className="font-medium text-ink">Mobile.</b> A code on WhatsApp confirms it and signs you in. Indian rules (CERT-In) ask us to hold a verified number for compute rental. Any country code works.</li>
          {/* Owner, 30 Dec 2026: say plainly how people can pay, and where Connect is. Pakistan is
              refused at checkout (payments_unsupported_countries), so "almost every country". */}
          <li>
            <b className="font-medium text-ink">Pay.</b>{" "}
            {usdView
              ? "Any credit or debit card from almost every country (not sanctioned ones), in US dollars with no GST."
              : "UPI, netbanking, or any credit or debit card. International cards from almost every country work too (not sanctioned ones)."}
          </li>
          <li><b className="font-medium text-ink">Download Connect.</b> Once you have paid, your activity page has the Connect download for Mac and Windows. It is the app that opens your workstation.</li>
          <li className="text-ink-3">No Aadhaar, passport or other ID to upload.</li>
        </ol>
      </details>
      </div>
    </FlowShell>
  );
}
