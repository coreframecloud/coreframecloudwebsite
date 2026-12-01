import Link from "next/link";
import type { Currency } from "@/lib/money";
import { formatMoney } from "@/lib/money";
import type { RateCard } from "@/lib/rate-card";
import { ladderDisk, type VisitorBuilderData } from "@/lib/offer-ladder";
import type { StorageTerms } from "@/lib/storage-terms";
import { SOFTWARE_DIRECTORY } from "@/lib/software-facts";
import { ExplainerVideo } from "@/components/video/explainer-video";
import { PayBuilder } from "@/components/pricing/pay-builder";
import { OfferLadder } from "@/components/pricing/offer-ladder";
import { FaqList, type FaqItem } from "@/components/ui/faq-list";

/**
 * The home page (owner, 1 Dec 2026, second pass: "too much text everywhere",
 * "the builder must come much earlier", "let the reel explain the workflow").
 *
 *   1  the payroll line, then "Build your workstation" straight under it, with
 *      the receipt and the yellow Pay in the first desktop screen and the
 *      offers as one line of subtext
 *   2  the workflow reel, large enough to read, beside "What is Coreframe?":
 *      one sentence and a handful of one-line facts
 *   3  five questions, the application links, the footer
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
 * Screen 2: the workflow reel carries "how it works" (muted autoplay in view,
 * a sound button; never autoplayed under reduced motion), and beside it what
 * Coreframe is, as one sentence and one-line facts. The full answer stays in
 * the server HTML in a closed <details> (AEO, 30 Oct 2026).
 */
export function ReelAndFacts({
  data,
  card,
  currency,
  storage,
  fromRate,
}: {
  data: VisitorBuilderData | null;
  card: RateCard | null;
  currency: Currency;
  storage: StorageTerms;
  fromRate?: string;
}) {
  const disk = ladderDisk(card, currency);
  const d0 = disk?.options[0] ?? null;
  const diskGpu = disk ? data?.gpus.find((g) => g.slug === disk.gpuSlug) : null;
  const rate = fromRate?.replace(/^from /, "");
  const price = rate ? ` ${fromRate?.startsWith("from ") ? "from" : "at"} ${rate} an hour${currency === "USD" ? "" : " including GST"}` : "";
  const facts: { k: string; v: string }[] = [
    ...(data?.gpus ?? []).map((g) => ({ k: g.name, v: `${g.spec} · ${g.cpu}` })),
    { k: "Installed", v: "Unreal Engine, D5 Render, Blender, Twinmotion" },
    { k: "Your files", v: `${storage.paidGb} GB of storage, kept 30 days after your last top-up` },
    ...(d0
      ? [{ k: "My disk", v: `Keep your own Windows, from ${formatMoney(d0.price, currency)} a month${diskGpu ? ` (${diskGpu.name})` : ""}` }]
      : []),
    { k: "Hosted", v: "Tier III data centre, all data in India" },
  ];
  return (
    <section className="mt-10 bg-tint-blue sm:mt-14" aria-labelledby="what-is-coreframe" data-cf-section="reel-facts">
      <div className={`${WRAP} grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:gap-14`}>
        <ExplainerVideo
          video="faq"
          currency={currency}
          where="home_reel"
          preload="metadata"
          caption="Sign-up to first session, in one minute"
          widthClass="max-w-[440px]"
        />
        <div className="min-w-0">
          <h2 id="what-is-coreframe" className="cf-section-title">What is Coreframe?</h2>
          <p className="mt-3 max-w-[34rem] text-[16px] leading-[1.6] text-ink sm:text-[17px]">
            A full Windows desktop with a dedicated NVIDIA RTX GPU and your design software installed, streamed to your own computer.
          </p>
          <dl className="mt-5 divide-y divide-ink/10 border-y border-ink/10">
            {facts.map((f) => (
              <div key={f.k} className="flex flex-col gap-x-4 py-2.5 sm:flex-row sm:items-baseline">
                <dt className="shrink-0 font-heading text-[15px] leading-6 font-medium text-ink sm:w-[7.5rem]">{f.k}</dt>
                <dd className="min-w-0 text-[14.5px] leading-6 text-ink-2 tabular-nums">{f.v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 flex flex-wrap gap-x-5 text-[14px] leading-6 text-ink-2">
            <Link href="/apps" className={`inline-flex min-h-11 items-center ${underline}`}>Everything installed</Link>
            <Link href="/trust" className={`inline-flex min-h-11 items-center ${underline}`}>Security and data</Link>
            <Link href="/enterprise" className={`inline-flex min-h-11 items-center ${underline}`}>Team plans</Link>
          </p>
          <details className="cf-answer group">
            <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 text-[14px] font-medium text-ink-2 transition hover:text-ink [&::-webkit-details-marker]:hidden">
              <span aria-hidden className="text-[16px] leading-none transition-transform duration-200 group-open:rotate-45">+</span>
              Read the full answer
            </summary>
            <p className="mt-1 max-w-[40rem] text-[15px] leading-[1.65] text-ink-2">
              Coreframe Cloud is a ready-to-work cloud virtual workstation: a full Windows desktop with a
              dedicated NVIDIA RTX GPU and design software such as D5 Render, Blender, Twinmotion and
              Unreal Engine already installed, streamed to your own PC through the Coreframe Connect app.
              It is ready in four clicks and billed per minute{price}, and the files you upload stay
              between sessions. The workstations are hosted in a Tier III data centre in India, and all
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
    </section>
  );
}

/** The home FAQ: a short pick from the site's own FAQ (buildFaq), answers unchanged. */
export const HOME_FAQ_QUESTIONS = [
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
