import Image from "next/image";
import type { ReactNode } from "react";
import { formatMoney, type Currency } from "@/lib/money";
import { ladderDisk, visitorBuilderData } from "@/lib/offer-ladder";
import type { RateCard } from "@/lib/rate-card";

/**
 * "Can I keep my setup between sessions?" (owner, 1 Dec 2026): My disk named
 * in bold and said in plain words, with the Connect app's own launch step
 * beside it, where the customer picks One-time disk or My disk.
 *
 * Sizes, prices, the first-month offer and the card it runs on come from the
 * live rate card (lib/offer-ladder.ts); with no disk on offer this returns
 * null and the question is not asked. `a` is the same answer as plain text,
 * for FAQPage structured data; `node` is what the page shows.
 *
 * The picture is the real Connect 1.4.4 renderer (apps/desktop-client in the
 * control-plane repo) drawn in headless Chrome against a mock API with a
 * dummy staff account and the prices live on 1 Dec 2026, one file per
 * currency (one currency per visitor). It quotes the disk prices, so it must
 * be re-made when they change: both files show 200 GB and 350 GB.
 *
 * "My disk" links to the builder's own "How My disk billing works" list
 * (#my-disk-billing in components/pricing/workstation-builder.tsx), which is
 * on every page that asks this question.
 */
export const MY_DISK_QUESTION = "Can I keep my setup between sessions?";

/** The disk prices the two screenshots were made with; a different rate card hides the picture. */
const SHOT_PRICES: Record<Currency, number[]> = { INR: [999, 1499], USD: [9.99, 14.99] };

export function myDiskFaq(card: RateCard | null, currency: Currency): { q: string; a: string; node: ReactNode } | null {
  const disk = ladderDisk(card, currency);
  if (!disk?.options.length) return null;
  const gpu = visitorBuilderData(card, currency)?.gpus.find((g) => g.slug === disk.gpuSlug);
  if (!gpu) return null;
  const m = (v: number) => formatMoney(v, currency);
  const sizes = disk.options.map((o) => `${o.sizeGb} GB for ${m(o.price)} a month`).join(" or ");
  const first = disk.firstMonthPercent ? `, with ${disk.firstMonthPercent}% off the first month of your first disk` : "";
  const lead = ` is your own persistent Windows disk on the ${gpu.name}: your apps, settings and files stay exactly as you left them, session after session.`;
  const terms = ` ${sizes}, renewed monthly from your wallet${first}.`;
  const shotMatches = disk.options.length === 2 && disk.options.every((o, i) => o.price === SHOT_PRICES[currency][i]) && disk.options[0].sizeGb === 200 && disk.options[1].sizeGb === 350;
  return {
    q: MY_DISK_QUESTION,
    a: `Yes. My disk${lead}${terms}`,
    node: (
      <>
        Yes.{" "}
        <a href="#my-disk-billing" className="font-semibold text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-ink">
          My disk
        </a>
        {lead}
        {terms}
        {shotMatches ? (
          <span className="mt-3 block">
            <Image
              src={currency === "USD" ? "/home/connect-my-disk-choice-usd.webp" : "/home/connect-my-disk-choice.webp"}
              alt="The launch step in the Coreframe Connect app: a choice between One-time disk, a clean Windows every launch, and My disk, your own Windows kept, with its two sizes and monthly prices."
              width={1220}
              height={490}
              sizes="(max-width: 480px) 100vw, 440px"
              className="h-auto w-full max-w-[440px] rounded-[12px] border border-rule"
            />
            <span className="mt-1.5 block text-[13px] leading-5 text-ink-3">You choose it when you launch, in the Coreframe Connect app.</span>
          </span>
        ) : null}
      </>
    ),
  };
}
