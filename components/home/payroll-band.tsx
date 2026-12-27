import { TrackedLink } from "@/components/analytics/tracked-link";
import { OFFERINGS } from "@/lib/offerings";
import { BuilderSheetButton } from "@/components/pricing/builder-sheet";
import type { VisitorBuilderData } from "@/lib/offer-ladder";
import type { Currency } from "@/lib/money";
import { PayrollCounter } from "@/components/home/payroll-counter";
import { HeroRotator } from "@/components/home/hero-rotator";

// The GPU entry (price first, account at Start).
const GPU_ENTRY = OFFERINGS.find((o) => o.id === "gpu")?.cta.href ?? "/software/gpu-workstation-rental-india#pick-a-gpu";

/**
 * The payroll tagline (owner, 11 Nov 2026). Full width, one line of
 * headline, one quieter line under it. "payroll" carries the band's one
 * yellow marker, the paper highlight style (.cf-hl-marker). Same words in
 * both currencies: it quotes no price.
 *
 * `hero` (owner, 1 Dec 2026): the home page opens on this band. It carries the
 * page's H1 and one primary action, an ink pill that opens "Build your
 * workstation" in a sheet (pay on the page, no navigation). Without a rate
 * card the action is the plain GPU link.
 *
 * Also used on the GPU workstations page after its price block, as a quiet
 * band with a text link. `location` tells the uses apart in analytics.
 */
export function PayrollBand({
  location,
  className = "",
  hero = false,
  builder = null,
  currency = "INR",
  heroAction = null,
}: {
  location: string;
  className?: string;
  hero?: boolean;
  builder?: VisitorBuilderData | null;
  currency?: Currency;
  /** The hero's main action when there is one (owner, 21 Dec 2026: The Warm-up, for its audience only). */
  heroAction?: React.ReactNode;
}) {
  const Heading = hero ? "h1" : "h2";
  const label = "Put the render on our GPU";
  return (
    <section className={`px-5 ${className}`} aria-labelledby={`payroll-${location}`} data-cf-section={hero ? "hero" : undefined}>
      <div className="cf-wide text-center">
        {hero ? (
          // The brand line (owner, 27 Dec 2026): "Running out of time?" over
          // "Render faster. Get your time back." is the page's visible H1. The
          // rotating "We save time for (who): (how)" line sits under it,
          // aria-hidden; the H1 carries the same words for screen readers.
          <>
            <p className="text-[14px] font-semibold tracking-[0.08em] text-ink-2 uppercase sm:text-[15px]">Running out of time?</p>
            <h1
              id={`payroll-${location}`}
              className="mx-auto mt-3 max-w-[52rem] font-heading text-[38px] leading-[1.05] font-semibold tracking-[-0.03em] text-ink text-balance sm:text-[60px] lg:text-[72px]"
            >
              Render faster. <span className="cf-hl-marker">Get your time back.</span>
              <span className="sr-only">
                {" "}We save time for architects, graphic designers, animators, VFX artists, video editors and game developers
                with a powerful GPU workstation you use from any laptop.
              </span>
            </h1>
            <div className="mt-5">
            <HeroRotator />
            </div>
            <p className="mx-auto mt-3 font-[family-name:var(--font-serif)] text-[clamp(20px,2.6vw,30px)] leading-[1.2] italic text-ink text-balance">
              <span className="cf-pop-sunset">At a studio, waiting isn&rsquo;t an annoyance. It&rsquo;s payroll.</span>
            </p>
          </>
        ) : (
          <>
            <Heading id={`payroll-${location}`} className="cf-section-title mx-auto max-w-[40rem]">
              At a studio, waiting isn&rsquo;t an annoyance. It&rsquo;s <span className="cf-hl-marker">payroll</span>.
            </Heading>
            <p className="cf-lead mx-auto mt-4 max-w-[36rem]">
              Three people watching a progress bar is three salaries standing still.
            </p>
          </>
        )}
        {hero ? <PayrollCounter currency={currency} /> : null}
        {hero && heroAction ? heroAction : null}
        {hero ? (
          // The home page's hero has no button since the second pass of 1 Dec
          // 2026: "Build your workstation" is the very next thing on the page.
          builder ? (
            <div className="mt-6 flex justify-center">
              <BuilderSheetButton data={builder} label={`${label} →`} className="cfh-pill-dark min-h-12 px-7 text-[15px]" where={location} />
            </div>
          ) : null
        ) : (
          <p className="mt-6">
            <TrackedLink
              href={GPU_ENTRY}
              event="offering_cta_click"
              params={{ offering: "gpu", label, location }}
              className="inline-flex min-h-11 items-center text-[15px] font-medium text-ink underline decoration-rule underline-offset-4 transition hover:decoration-ink"
            >
              {label}&nbsp;&rarr;
            </TrackedLink>
          </p>
        )}
      </div>
    </section>
  );
}
