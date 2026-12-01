import Image from "next/image";
import { Reveal } from "@/components/home/redesign/reveal";
import { TrackedLink } from "@/components/analytics/tracked-link";
import { OFFERINGS, type Offering, type OfferingStatus } from "@/lib/offerings";
import type { Currency } from "@/lib/money";
import { ladderLead, ladderRanges, vramSteps, type LadderRanges, type RateCard } from "@/lib/rate-card";

/**
 * The price lines on the service band, in ONE currency: the visitor's
 * (owner, 18 Oct 2026; proxy.ts picks the copy). Every figure from the live
 * rate card.
 *
 * 1 Dec 2026: CFD and Studio are retired from the website (owner), and the
 * home page's three-card hero is gone; GPU workstations are the one service.
 */
export type OfferingPrices = {
  currency: Currency;
  /** The GPU ladder as ranges (owner, 21 Oct 2026), or null without a rate card. */
  ladder: LadderRanges | null;
  /** The lineup and its lowest live price in `currency` (owner, 24 Oct 2026). */
  lineup: ReturnType<typeof ladderLead>;
  /** Distinct public GPU memory sizes, smallest first. */
  vramSteps: number[];
};

/** The first-top-up offer, short: introOfferShort() in the page's currency. */
export type IntroShort = { main: string; alt: string | null; bare: string };

export function offeringPrices(card: RateCard | null, currency: Currency): OfferingPrices {
  return {
    currency,
    ladder: ladderRanges(card),
    lineup: ladderLead(card, currency),
    vramSteps: vramSteps(card),
  };
}

type BadgeStatus = OfferingStatus | "Coming soon";

const BADGE: Record<BadgeStatus, string> = {
  // Live wears the highlight yellow (31 Oct 2026); the "soon" states went
  // neutral so they no longer read as a second, paler yellow.
  Live: "cf-hl-fill",
  // Tint, not a solid blue fill (27 Nov 2026): blue fill is for buttons.
  New: "cf-badge-new",
  "Opening soon": "bg-[#e9ebef] text-[#101113]",
  "Coming soon": "bg-[#e9ebef] text-[#101113]",
};

export function StatusBadge({ status, className = "" }: { status: BadgeStatus; className?: string }) {
  return (
    // .cf-badge (globals.css, 31 Oct 2026): fixed height, flex-centred, the
    // text trimmed to its cap height and its trailing tracking cancelled, so
    // the word sits in the optical middle of the pill.
    <span className={`cf-badge ${BADGE[status]} ${className}`}>
      {status === "Live" ? <span className="cf-live-dot cf-badge-dot" aria-hidden /> : null}
      <span className="cf-badge-t">{status}</span>
    </span>
  );
}

function ctaEvent(href: string) {
  return href.startsWith("/signup") ? "signup_click" : "offering_cta_click";
}

/** One theme per product (owner, 16 Oct 2026): GPU = the cinema panel. */
const BAND_TINT: Record<Offering["id"], string> = {
  gpu: "cf-cine",
};

/** The points each band lists. Facts only, the same ones the service pages carry. */
const bandPoints = (prices: OfferingPrices): Record<Offering["id"], string[]> => ({
  gpu: [
    // The GPU ladder, as ranges from the live rate card (owner, 21 Oct 2026).
    prices.ladder
      ? `${prices.lineup?.range ?? prices.ladder.gpu} · ${prices.ladder.vram} VRAM · ${prices.ladder.cpu} · ${prices.ladder.ram} RAM`
      : "A dedicated GPU, a whole card to yourself",
    "Unreal Engine, D5 Render, Blender and Twinmotion preinstalled",
    prices.currency === "USD"
      ? "Billed per minute, no GST; close it and billing stops"
      : "Billed per minute, GST included; close it and billing stops",
  ],
});

const BAND_BODY: Record<Offering["id"], string> = {
  gpu: "Open D5, Lumion, Blender or Twinmotion on a full Windows workstation from the laptop you already own, streamed in 4K. Your project files stay on storage in India between sessions.",
};

function BandMedia({ o }: { o: Offering }) {
  return (
    <figure className="min-w-0">
      <div className={`overflow-hidden rounded-[24px] ${o.image.fit === "contain" ? "bg-white p-2" : "bg-night"}`}>
        <Image
          src={o.image.src}
          alt={o.image.alt}
          width={o.image.width}
          height={o.image.height}
          className="h-auto w-full"
          sizes="(min-width: 1024px) 540px, 100vw"
        />
      </div>
      {o.image.caption ? <figcaption className="mt-3 text-[13.5px] text-ink-3">{o.image.caption}</figcaption> : null}
    </figure>
  );
}

function OfferingBand({ o, flip, prices }: { o: Offering; flip: boolean; prices: OfferingPrices }) {
  return (
    <section id={o.id} className="scroll-mt-20" data-cf-section={`offer-${o.id}`}>
      <Reveal
        className={`grid items-center gap-10 overflow-hidden rounded-[32px] p-7 sm:p-12 lg:grid-cols-2 ${BAND_TINT[o.id]}`}
      >
        <div className={`min-w-0 ${flip ? "lg:order-2" : ""}`}>
          <div className="flex flex-wrap items-center gap-2.5">
            <p className="cf-eyebrow-dot text-[13px] font-semibold tracking-[0.1em] text-ink-2 uppercase">{o.longName}</p>
            <StatusBadge status={o.status} />
          </div>
          <h2 className="cfh-h2 mt-4">{o.headline}</h2>
          <p className="mt-5 max-w-[32rem] text-[17px] leading-[1.6] text-ink-2">{BAND_BODY[o.id]}</p>
          <ul className="mt-7 space-y-3">
            {bandPoints(prices)[o.id].map((t) => (
              <li key={t} className="flex items-start gap-3 text-[15.5px] text-ink">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" />
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <TrackedLink
              href={o.cta.href}
              event={ctaEvent(o.cta.href)}
              params={{ offering: o.id, label: o.cta.label, location: "home_band" }}
              className="cfh-pill-dark"
            >
              {o.cta.label}
            </TrackedLink>
            <TrackedLink
              href={o.secondary.href}
              event="offering_cta_click"
              params={{ offering: o.id, label: o.secondary.label, location: "home_band_secondary" }}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/25 px-6 py-3 text-[14px] font-semibold tracking-[0.02em] text-ink uppercase transition-colors hover:bg-ink/5"
            >
              {o.secondary.label}
            </TrackedLink>
          </div>
        </div>
        <div className={`min-w-0 ${flip ? "lg:order-1" : ""}`}>
          <BandMedia o={o} />
        </div>
      </Reveal>
    </section>
  );
}

/** One band per service (GPU workstations only since 1 Dec 2026). */
export function OfferingBands({ prices }: { prices: OfferingPrices }) {
  return (
    <div className="cfh-wrap space-y-6 pt-16 pb-6 sm:space-y-8 sm:pt-20">
      {OFFERINGS.map((o, i) => (
        <OfferingBand key={o.id} o={o} flip={i % 2 === 1} prices={prices} />
      ))}
    </div>
  );
}

/**
 * The service, compact, for pages that describe Coreframe as a whole
 * (/about, /solutions). Light background, plain links.
 */
export function OfferingsStrip({ location }: { location: string }) {
  return (
    <div className="grid gap-4">
      {OFFERINGS.map((o) => (
        <div key={o.id} className={`flex min-w-0 flex-col rounded-[24px] p-6 ${BAND_TINT[o.id]}`}>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[13px] font-semibold tracking-[0.1em] text-ink-2 uppercase">{o.name}</p>
            <StatusBadge status={o.status} />
          </div>
          <p className="mt-3 font-heading text-[20px] leading-[1.25] font-medium text-ink">{o.headline}</p>
          <p className="mt-2 text-[14.5px] leading-[1.55] text-ink-2">{o.line}</p>
          <TrackedLink
            href={o.href}
            event="offering_cta_click"
            params={{ offering: o.id, label: o.longName, location }}
            className="cfh-link mt-auto pt-5 text-ink"
          >
            {o.longName} <span aria-hidden>→</span>
          </TrackedLink>
        </div>
      ))}
    </div>
  );
}
