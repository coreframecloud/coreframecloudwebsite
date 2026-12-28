import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { HomeFaq, SoftwareLine, WhatIsCoreframe } from "@/components/home/compact/story";
import { GuideBand, ProblemBand, QUOTES } from "@/components/home/story-brand";
import { GuideMobile, PlanMobile, ProblemMobile } from "@/components/home/story-mobile";
import type { FaqItem } from "@/components/ui/faq-list";
import { PageByline } from "@/components/seo/page-byline";
import type { Currency } from "@/lib/money";
import type { StarterOffer } from "@/lib/starter-offer";
import { BRAND_LINE_A, BRAND_LINE_B, SAVE_TIME_STATEMENTS } from "@/lib/save-time";

/**
 * Shared parts of the three home layouts under review (27 Dec 2026, owner:
 * "rethink the layout of this homepage ... and the font"). The live home page
 * (app/page.tsx, app/home-view.tsx) is untouched. Each layout is a plain
 * scrolling page: the six-step deck and its step strip are gone, so the brand
 * line starts right under the header.
 *
 * When one ships, it takes over from HomeView and also needs HomeView's FAQ
 * structured data and PageByline, which these previews leave out on purpose
 * (they are noindex and must not publish a second copy of the home schema).
 */

export function previewMetadata(letter: "A" | "B" | "C"): Metadata {
  return {
    title: { absolute: `Home layout ${letter} (preview): ${BRAND_LINE_A} ${BRAND_LINE_B}` },
    robots: { index: false, follow: false },
  };
}

/**
 * One design language per layout (27 Dec 2026, owner: "I want the design
 * language to be clear"). Two typefaces at most, plus the header's.
 * - "display" (A): the layout's face for every heading and statement line,
 *   Inter for body text.
 * - "titles" (B): the layout's face only on the H1 and the section titles
 *   (h1, h2; see .cf-serif-titles in globals.css). Labels, cards, quotes and
 *   body stay Inter.
 * --font-serif (the italic statement lines and quotes in the story bands)
 * follows the same rule, so no third face slips in.
 */
export function VariantShell({
  fontVariable,
  fontVar,
  mode = "display",
  className = "",
  children,
}: {
  /** The next/font `variable` class. */
  fontVariable: string;
  /** The CSS variable that class defines, e.g. "--font-inter-tight". */
  fontVar: string;
  mode?: "display" | "titles";
  className?: string;
  children: ReactNode;
}) {
  const sans = `var(--font-inter), -apple-system, "Segoe UI", sans-serif`;
  const stack = mode === "display" ? `var(${fontVar}), ${sans}` : sans;
  return (
    <main
      className={`text-ink ${fontVariable} ${mode === "titles" ? "cf-serif-titles" : ""} ${className}`}
      style={{ "--font-heading": stack, "--font-display": stack, "--font-serif": stack } as CSSProperties}
    >
      {children}
    </main>
  );
}

/** Phones get the short one-screen version of a story band, as on the live page. */
export function Problem() {
  return (
    <div>
      <div className="md:hidden"><ProblemMobile /></div>
      <div className="hidden md:block"><ProblemBand /></div>
    </div>
  );
}

export function Guide({ warmUp = null, currency = "INR" }: { warmUp?: StarterOffer | null; currency?: Currency } = {}) {
  return (
    <div>
      <div className="md:hidden"><GuideMobile quote={QUOTES[0]} /></div>
      <div className="hidden md:block"><GuideBand warmUp={warmUp} currency={currency} /></div>
    </div>
  );
}

export function How({ currency, fromRate, reel = true }: { currency: Currency; fromRate?: string; reel?: boolean }) {
  return (
    <div>
      <div className="md:hidden"><PlanMobile currency={currency} /></div>
      <div className="hidden md:block"><WhatIsCoreframe currency={currency} fromRate={fromRate} reel={reel} /></div>
    </div>
  );
}

/** Questions, the application links, and the way to the other two layouts. */
export function Tail({ faq, current, live = false }: { faq: FaqItem[]; current: "a" | "b" | "c"; live?: boolean }) {
  if (live) {
    // The live home page (A/B test, 27 Dec 2026): who and when, no preview links.
    return (
      <>
        <HomeFaq items={faq} />
        <SoftwareLine />
        <div className="cfh-wrap py-6">
          <PageByline path="/" className="text-ink-3" />
        </div>
      </>
    );
  }
  return (
    <>
      <HomeFaq items={faq} />
      <SoftwareLine />
      <nav aria-label="Home layouts under review" className="cfh-wrap flex flex-wrap items-center gap-x-4 gap-y-1 py-6 text-[13px] text-ink-3">
        <span>Preview, not the live home page:</span>
        {(["a", "b", "c"] as const).map((v) =>
          v === current ? (
            <span key={v} className="font-semibold text-ink">Layout {v.toUpperCase()}</span>
          ) : (
            <Link key={v} href={`/preview/home-${v}`} className="inline-flex min-h-11 items-center underline decoration-rule underline-offset-4 hover:text-ink">
              Layout {v.toUpperCase()}
            </Link>
          ),
        )}
      </nav>
    </>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * "We save time for", all six audiences at once, set like a timetable. The
 * same approved lines as the rotating line (lib/save-time.ts), standing still:
 * nothing to wait for, and every audience is in the server HTML as real text.
 */
export function AudienceLedger({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <h2 className="text-[12px] font-semibold tracking-[0.14em] text-ink-2 uppercase sm:text-[12.5px]">We save time for</h2>
      <dl className="mt-3 border-t border-rule-strong">
        {SAVE_TIME_STATEMENTS.map((s) => (
          <div key={s.who} className="grid grid-cols-[7.25rem_minmax(0,1fr)] items-baseline gap-x-4 border-b border-rule py-3 sm:grid-cols-[10.5rem_minmax(0,1fr)] sm:py-3.5">
            <dt className="font-heading text-[15.5px] leading-[1.25] font-bold tracking-[-0.01em] text-ink sm:text-[19px]">{cap(s.who)}</dt>
            <dd className="text-[14.5px] leading-[1.4] text-ink-2 sm:text-[16px]">{cap(s.how)}.</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
