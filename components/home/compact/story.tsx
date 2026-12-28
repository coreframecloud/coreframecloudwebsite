import Link from "next/link";
import type { Currency } from "@/lib/money";
import type { RateCard } from "@/lib/rate-card";
import type { VisitorBuilderData } from "@/lib/offer-ladder";
import { SOFTWARE_DIRECTORY } from "@/lib/software-facts";
import { ExplainerVideo, ExplainerVideoButton } from "@/components/video/explainer-video";
import { HowGraphic } from "@/components/home/compact/how-graphic";
import { PayBuilder } from "@/components/pricing/pay-builder";
import { OfferLadder } from "@/components/pricing/offer-ladder";
import { FaqList, type FaqItem } from "@/components/ui/faq-list";

/**
 * The home page (owner, 1 Dec 2026, second pass: "too much text everywhere",
 * "the builder must come much earlier", "let the reel explain the workflow").
 *
 *   1  the payroll line
 *   2  "What is Coreframe?": one picture and one sentence, the workflow reel
 *      beside it (third pass: explain first, then ask for payment)
 *   3  "Build your workstation" with the receipt, the yellow Pay and the
 *      offers as one line of subtext
 *   4  five questions, the application links, the footer
 *
 * Every figure is read from the live rate card in the visitor's currency; the
 * hardware lines are the builder's own GPU data (lib/offer-ladder.ts), so the
 * page cannot quote a spec the builder does not.
 */

const WRAP = "cfh-wrap";
const underline = "underline decoration-rule underline-offset-4 transition hover:text-ink hover:decoration-ink";

/** "Build your workstation", directly under the hook. */
export function BuildSection({
  data,
  card,
  fromRate,
  currency,
}: {
  data: VisitorBuilderData;
  card: RateCard | null;
  fromRate?: string;
  currency: Currency;
}) {
  return (
    <section id="build" className={`${WRAP} scroll-mt-20 pt-7 sm:pt-9`} aria-labelledby="home-build-title" data-cf-section="builder">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="home-build-title" className="font-heading text-[22px] leading-7 font-medium tracking-[-0.01em] text-ink sm:text-[26px] sm:leading-8">
          Build your workstation
        </h2>
        <p className="text-[14px] leading-6 text-ink-2 sm:text-[15px]">
          {fromRate ? `${fromRate.charAt(0).toUpperCase()}${fromRate.slice(1)} an hour, ` : ""}
          {currency === "USD" ? "no GST" : "GST included"}, billed per minute.
        </p>
      </div>
      <div className="mt-4">
        <PayBuilder data={data} where="home_builder" layout={{ heading: null, headingId: "home-build", stickyBar: "fixed", stickyFrom: "reached" }} />
      </div>
      <OfferLadder card={card} currency={currency} className="mt-2" />
    </section>
  );
}

/**
 * "What is Coreframe?", before the builder (owner, 1 Dec 2026, third pass: the
 * builder straight after the hook felt like asking for payment before saying
 * what Coreframe is). One picture (HowGraphic) with one sentence, and the
 * 30-second ad reel beside it (who it is for): muted autoplay in view on a
 * desktop; on a phone the picture comes first and the reel is tap-to-play
 * under it. The one-minute setup reel is a row that opens it. The six
 * one-line facts of the second pass are gone: the picture says them, and the
 * builder right below carries each card's spec. The full answer stays in the
 * server HTML in a closed <details> (AEO, 30 Oct 2026).
 */
export function WhatIsCoreframe({
  currency,
  fromRate,
  reel = true,
  title = "What is Coreframe?",
}: {
  currency: Currency;
  fromRate?: string;
  /** False where the page already showed the 30-second reel (a home layout with the reel in its hero). */
  reel?: boolean;
  title?: string;
}) {
  const rate = fromRate?.replace(/^from /, "");
  const price = rate ? ` ${fromRate?.startsWith("from ") ? "from" : "at"} ${rate} an hour${currency === "USD" ? "" : " including GST"}` : "";
  return (
    <section className="mt-8 bg-tint-blue sm:mt-10" aria-labelledby="what-is-coreframe" data-cf-section="what-is">
      <div className={`${WRAP} grid items-center gap-8 py-9 sm:py-12 lg:gap-12 ${reel ? "lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]" : ""}`}>
        {/* The 30-second ad reel says who Coreframe is for (owner, 1 Dec 2026);
            the rupee cut for India, the dollar cut elsewhere. */}
        {reel ? (
          <div className="hidden lg:block">
            <ExplainerVideo video="how" currency={currency} where="home_reel" preload="metadata" caption="Who it is for, in 30 seconds" widthClass="max-w-[400px]" />
          </div>
        ) : null}
        <div className={`min-w-0 ${reel ? "" : "lg:max-w-[54rem]"}`}>
          <h2 id="what-is-coreframe" className="cf-section-title">{title}</h2>
          <p className="mt-3 max-w-[36rem] text-[16px] leading-[1.6] text-ink sm:text-[17px]">
            A full Windows desktop with a dedicated NVIDIA RTX GPU and your design software installed, streamed to your own computer. Open your Blender, D5, Twinmotion or Unreal file there and the render runs on an RTX&nbsp;5070 or 5080, while your own computer stays free for the next job.
          </p>
          <HowGraphic className="mt-6" />
          {reel ? (
            <div className="mt-6 lg:hidden">
              <ExplainerVideo video="how" currency={currency} where="home_reel_phone" autoPlay={false} caption="Who it is for, in 30 seconds" widthClass="max-w-[360px]" />
            </div>
          ) : null}
          {/* The one-minute setup reel, one tap away: how it works, start to finish. */}
          <ExplainerVideoButton video="first" currency={currency} where="home_setup_tile" label="How it works: your first session, start to finish" className="mt-5 max-w-[26rem]" />
          <div className="mt-2 flex flex-wrap items-center gap-x-5 text-[14px] leading-6 text-ink-2">
            <Link href="/apps" className={`inline-flex min-h-11 items-center ${underline}`}>Everything installed</Link>
            <Link href="/trust" className={`inline-flex min-h-11 items-center ${underline}`}>Security and data</Link>
          </div>
          <details className="cf-acc cf-answer group">
            <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 text-[14px] font-medium text-ink-2 transition hover:text-ink [&::-webkit-details-marker]:hidden">
              <span aria-hidden className="text-[16px] leading-none transition-transform duration-200 group-open:rotate-45">+</span>
              Read the full answer
            </summary>
            <p className="mt-1 max-w-[40rem] text-[15px] leading-[1.65] text-ink-2">
              Coreframe Cloud is a ready-to-work cloud virtual workstation: a full Windows desktop with a
              dedicated NVIDIA RTX GPU and design software such as D5 Render, Blender, Twinmotion and
              Unreal Engine already installed, streamed to your own PC through the Coreframe Cloud Connect app.
              It is ready in four clicks and billed per minute{price}, and the files you upload stay
              between sessions. The workstations are hosted in a Tier II data centre in India, and all
              infrastructure and customer data stay in India. Customers anywhere in the world use the same
              workstations.
            </p>
            <p className="mt-2 text-[14px] leading-[1.6] text-ink-2">
              <Link href="/virtual-workstation-vs-gpu-server" className={underline}>
                How a ready-to-work workstation differs from a bare GPU server
              </Link>
            </p>
          </details>
        </div>
      </div>
      {/* 20 Dec 2026: no "Configure your workstation" jump here. The home page is the story; the builder
          lives on /pricing and the last step offers the Small project pack first (owner). */}
    </section>
  );
}

/** The home FAQ: a short pick from the site's own FAQ (buildFaq), answers unchanged. */
export const HOME_FAQ_QUESTIONS = [
  "How do I speed up my render?",
  "Is this a render farm?",
  "How am I charged?",
  "Where do my files live, and who can see them?",
  "What internet speed do I need?",
  "Do I need to install anything?",
];

export function HomeFaq({ items }: { items: FaqItem[] }) {
  if (!items.length) return null;
  const half = Math.ceil(items.length / 2);
  return (
    <section id="faq" className={`${WRAP} scroll-mt-24 py-9 sm:py-12`} aria-labelledby="home-faq" data-cf-section="faq">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="home-faq" className="cf-section-title">Questions</h2>
        <Link href="/pricing#faq" className="inline-flex min-h-11 items-center text-[14px] font-medium text-ink underline decoration-rule underline-offset-4 hover:decoration-ink">
          All questions&nbsp;<span aria-hidden>→</span>
        </Link>
      </div>
      <div className="mt-4 grid items-start gap-3 lg:grid-cols-2">
        <FaqList items={items.slice(0, half)} />
        <FaqList items={items.slice(half)} />
      </div>
    </section>
  );
}

/** Every application page, one quiet line (SEO plan, 22 Oct 2026: the home page links them all). */
export function SoftwareLine() {
  return (
    <p className={`${WRAP} text-[14px] leading-[1.9] text-ink-2`}>
      <span className="text-ink-3">Runs on a Coreframe workstation: </span>
      {SOFTWARE_DIRECTORY.map((s, j) => (
        <span key={s.href}>
          {j > 0 ? " · " : ""}
          <Link href={s.href} className={underline}>{s.short}</Link>
        </span>
      ))}
    </p>
  );
}
