import { TrackedLink } from "@/components/analytics/tracked-link";
import { OFFERINGS } from "@/lib/offerings";
import { BuilderSheetButton } from "@/components/pricing/builder-sheet";
import type { VisitorBuilderData } from "@/lib/offer-ladder";
import type { Currency } from "@/lib/money";
import { PayrollCounter } from "@/components/home/payroll-counter";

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
}: {
  location: string;
  className?: string;
  hero?: boolean;
  builder?: VisitorBuilderData | null;
  currency?: Currency;
}) {
  const Heading = hero ? "h1" : "h2";
  const label = "Put the render on our GPU";
  return (
    <section className={`px-5 ${className}`} aria-labelledby={`payroll-${location}`} data-cf-section={hero ? "hero" : undefined}>
      <div className="cf-wide text-center">
        <Heading
          id={`payroll-${location}`}
          className={
            hero
              ? "mx-auto max-w-[46rem] font-heading text-[30px] leading-[1.1] font-medium tracking-[-0.02em] text-ink text-balance sm:text-[40px] lg:text-[46px]"
              : "cf-section-title mx-auto max-w-[40rem]"
          }
        >
          At a studio, waiting isn&rsquo;t an annoyance. It&rsquo;s <span className="cf-hl-marker">payroll</span>.
        </Heading>
        {/* The statement line (owner, 1 Dec 2026): its own editorial face,
            one line from tablet up, not the yellow highlight. */}
        <p
          className={
            hero
              ? "mx-auto mt-4 font-[family-name:var(--font-serif)] text-[clamp(22px,3.1vw,36px)] leading-[1.2] italic text-ink text-balance md:whitespace-nowrap"
              : "cf-lead mx-auto mt-4 max-w-[36rem]"
          }
        >
          {hero ? (
            // Pop colour (owner, 2 Dec 2026, option D): a sunset gradient so the line stands out.
            <span className="cf-pop-sunset">Three people watching a progress bar is three salaries standing still.</span>
          ) : (
            "Three people watching a progress bar is three salaries standing still."
          )}
        </p>
        {hero ? <PayrollCounter currency={currency} /> : null}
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
