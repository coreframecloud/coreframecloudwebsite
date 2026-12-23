import Link from "next/link";
import type { BlogContext } from "@/lib/blog/types";
import { StartSmallLine } from "@/components/pricing/start-small-line";
import type { Currency } from "@/lib/money";
import type { StarterOffer } from "@/lib/starter-offer";
import { introMoreGpusNote, withArticle } from "@/lib/rate-card";

/**
 * The soft call to action at the foot of every post.
 *
 * Offer terms come only from the rate card (getIntroOffer via BlogContext).
 * When no offer is live, the block says what the machine is and stops; it
 * never falls back to a typed "₹1,000 = 8 hours".
 */
export function BlogCta({
  ctx,
  cta,
  starter = null,
  currency = "INR",
}: {
  ctx: BlogContext;
  cta: string;
  /** The Warm-up, while the rate card lists it (23 Dec 2026). */
  starter?: StarterOffer | null;
  currency?: Currency;
}) {
  const o = ctx.intro;
  return (
    <section className="mt-16 rounded-cf border border-blue/20 bg-blue/[0.05] p-6 sm:p-8">
      <p className="cf-eyebrow mb-4">Try it on your own project</p>
      <h2 className="font-display text-[26px] leading-tight font-semibold text-ink">
        Open your heaviest scene on a Coreframe GPU workstation.
      </h2>
      <p className="mt-3 text-[16px] leading-7 text-ink-2">
        {o && ctx.introPrice && ctx.introHours
          ? `New accounts: your first top-up of ${ctx.introPrice} buys ${ctx.introHours}${o.gpuName ? ` on ${withArticle(o.gpuName)}` : ""}${introMoreGpusNote(o)}${o.validityDays ? `, to use within ${o.validityDays} days` : ""}. `
          : ctx.hourly
            ? `${ctx.hourly} ${ctx.taxIncl}, billed per minute. `
            : ""}
        Sign up with an email and a WhatsApp code, no ID documents. International cards work.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        {/* The home page story is the top of the funnel (owner, 20 Dec 2026). */}
        <Link href="/" data-cf-cta={cta} className="cf-btn-primary">
          See how it works
        </Link>
        <Link href="/pricing" className="cf-btn-secondary">
          See pricing
        </Link>
      </div>
      <StartSmallLine offer={starter} currency={currency} location="blog_cta" className="mt-4" />
    </section>
  );
}
