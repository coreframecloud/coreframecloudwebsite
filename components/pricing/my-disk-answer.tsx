import Image from "next/image";
import type { ReactNode } from "react";
import { formatMoney, type Currency } from "@/lib/money";
import { ADOBE_LINE } from "@/lib/disk-adobe";
import { ladderDisk, visitorBuilderData } from "@/lib/offer-ladder";
import type { RateCard } from "@/lib/rate-card";

/**
 * "Can I keep my setup between sessions?" (owner, 1 Dec 2026): My disk named
 * in bold and said in plain words, with the Connect app's own launch step
 * beside it, where the customer picks One-time disk or My disk.
 *
 * Sizes, prices, the first-month offer and the card it runs on come from the
 * live rate card (lib/offer-ladder.ts); with no disk on offer this returns
 * null and the question is not asked. `a` is the same answer in FaqList's
 * pointer form ("Lead.\n- point"); pass it through plainAnswer() for FAQPage
 * structured data. `node` is what the page shows.
 *
 * The picture is the real Connect 1.4.4 renderer (apps/desktop-client in the
 * control-plane repo) drawn in headless Chrome against a mock API with a
 * dummy staff account, one file per currency (one currency per visitor).
 * Re-made 7 Dec 2026 from the Connect demo screen "picker-newdisk" when 500 GB
 * and 1 TB opened. It quotes the disk sizes and prices, so it must be re-made
 * when they change: both files show 200 GB, 350 GB, 500 GB and 1 TB.
 *
 * "My disk" links to the builder's own "How My disk billing works" list
 * (#my-disk-billing in components/pricing/workstation-builder.tsx), which is
 * on every page that asks this question.
 */
export const MY_DISK_QUESTION = "Can I keep my setup between sessions?";

/** The disk sizes and prices the two screenshots were made with; a different rate card hides the picture. */
const SHOT_SIZES = [200, 350, 500, 1000];
const SHOT_PRICES: Record<Currency, number[]> = { INR: [999, 1499, 1999, 3499], USD: [9.99, 14.99, 19.99, 34.99] };

/** "200 GB for Rs 999, 350 GB for Rs 1,499 or 500 GB for Rs 1,999 a month" */
function sizesLine(parts: string[]): string {
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} or ${parts[parts.length - 1]}` : parts[0];
  return `${list} a month`;
}

/** Adobe on the bigger disks (every size from the normal base up): "on 350 GB", or "on 350 GB and up". */
function adobeLine(sizes: number[]): string[] {
  if (!sizes.length) return [];
  const where = sizes.length === 1 ? `${sizes[0]} GB` : `${sizes[0]} GB and up`;
  return [`Adobe Premiere Pro and After Effects come installed on ${where}`];
}

export function myDiskFaq(card: RateCard | null, currency: Currency): { q: string; a: string; node: ReactNode } | null {
  const disk = ladderDisk(card, currency);
  if (!disk?.options.length) return null;
  const gpu = visitorBuilderData(card, currency)?.gpus.find((g) => g.slug === disk.gpuSlug);
  if (!gpu) return null;
  const m = (v: number) => formatMoney(v, currency);
  const lead = "is your own persistent Windows disk, kept between sessions.";
  // Pointers (owner, 1 Dec 2026: crisp, pointer-based answers), in FaqList's "\n- " form.
  const points = [
    `On the ${gpu.name}`,
    "Apps, settings and files stay exactly as you left them",
    sizesLine(disk.options.map((o) => `${o.sizeGb} GB for ${m(o.price)}`)),
    ...adobeLine(disk.options.filter((o) => o.note === ADOBE_LINE).map((o) => o.sizeGb)),
    "Renewed monthly from your wallet",
    ...(disk.firstMonthPercent ? [`${disk.firstMonthPercent}% off the first month of your first disk`] : []),
  ];
  const shotMatches = disk.options.length === SHOT_SIZES.length &&
    disk.options.every((o, i) => o.sizeGb === SHOT_SIZES[i] && o.price === SHOT_PRICES[currency][i]);
  return {
    q: MY_DISK_QUESTION,
    a: `Yes. My disk ${lead}\n${points.map((p) => `- ${p}`).join("\n")}`,
    node: (
      <>
        <p className="text-ink">
          Yes.{" "}
          <a href="#my-disk-billing" className="font-semibold text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-ink">
            My disk
          </a>{" "}
          {lead}
        </p>
        <ul className="mt-1 list-disc space-y-0.5 pl-5">
          {points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        {shotMatches ? (
          <span className="mt-3 block">
            <Image
              src={currency === "USD" ? "/home/connect-my-disk-choice-4-usd.webp" : "/home/connect-my-disk-choice-4.webp"}
              alt="The launch step in the Coreframe Cloud Connect app: a choice between One-time disk, a clean Windows every launch, and My disk, your own Windows kept, with its four sizes and monthly prices."
              width={1436}
              height={528}
              sizes="(max-width: 480px) 100vw, 440px"
              className="h-auto w-full max-w-[440px] rounded-[12px] border border-rule"
            />
            <span className="mt-1.5 block text-[13px] leading-5 text-ink-3">You choose it when you launch, in the Coreframe Cloud Connect app.</span>
          </span>
        ) : null}
      </>
    ),
  };
}
