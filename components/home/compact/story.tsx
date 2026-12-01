import Link from "next/link";
import type { ReactNode } from "react";
import { NODE } from "@/lib/node-spec";
import type { Currency } from "@/lib/money";
import { formatMoney } from "@/lib/money";
import { publicGpus, shortGpuName, type LadderRanges, type RateCard } from "@/lib/rate-card";
import { ladderDisk, type VisitorBuilderData } from "@/lib/offer-ladder";
import type { StorageTerms } from "@/lib/storage-terms";
import { SOFTWARE_DIRECTORY } from "@/lib/software-facts";
import { ExplainerVideo, ExplainerVideoButton } from "@/components/video/explainer-video";
import { PayBuilder } from "@/components/pricing/pay-builder";
import { FaqList, type FaqItem } from "@/components/ui/faq-list";

/**
 * The home page as a three-screen story (owner, 1 Dec 2026: "keep the design
 * language intact, but shrink the whole experience into two to three
 * page-scroll where the client understands everything we have to offer and
 * makes an informed purchase").
 *
 *   1  the payroll line (components/home/payroll-band.tsx) and <Glance/>:
 *      what Coreframe is, in one sentence and four facts
 *   2  <HowAndWhat/>: the workflow reel, three steps, what is in the machine
 *   3  <BuildSection/> (the builder, receipt and yellow Pay on the page), the
 *      offers as one strip, <HomeFaq/>, the footer
 *
 * No new claims: every line here is a phrase the site already carried (the
 * "What is Coreframe?" answer, the facts band, the GPU band, the bento, the
 * offer list, the FAQ). Every figure is read from the live rate card in the
 * visitor's currency, and a missing value drops its line.
 */

/** One rhythm for the whole page: the same width and the same vertical step. */
const WRAP = "cfh-wrap";
const STEP = "py-9 sm:py-12";
const EYEBROW = "text-[12.5px] font-semibold tracking-[0.12em] text-ink-2 uppercase";

const underline = "underline decoration-rule underline-offset-4 transition hover:text-ink hover:decoration-ink";

function Fact({ k, v }: { k: ReactNode; v: ReactNode }) {
  return (
    <li className="min-w-0 rounded-[20px] border border-rule bg-paper-2 px-4 py-4 sm:px-5">
      <p className="font-heading text-[17px] leading-6 font-medium text-ink sm:text-[19px]">{k}</p>
      <p className="mt-1 text-[13.5px] leading-5 text-ink-2 sm:text-[14px]">{v}</p>
    </li>
  );
}

/**
 * Screen 1, under the payroll line: "What is Coreframe?" The first sentence of
 * the full answer, then four facts. The whole answer stays in the server HTML
 * in a native <details> (AEO, 30 Oct 2026), collapsed.
 */
export function Glance({
  fromRate,
  currency,
  vramRange,
}: {
  /** "from ₹99" / "₹99" in the page's currency, or none. */
  fromRate?: string;
  currency: Currency;
  vramRange?: string;
}) {
  const rate = fromRate?.replace(/^from /, "");
  const from = fromRate?.startsWith("from ");
  const price = rate ? ` ${from ? "from" : "at"} ${rate} an hour${currency === "USD" ? "" : " including GST"}` : "";
  return (
    <section className={`${WRAP} pt-8 pb-9 sm:pt-10 sm:pb-12`} aria-labelledby="what-is-coreframe" data-cf-section="glance">
      <div className="mx-auto max-w-[52rem] text-center">
        <h2 id="what-is-coreframe" className={EYEBROW}>What is Coreframe?</h2>
        <p className="mt-3 text-[16px] leading-[1.6] text-ink sm:text-[18px]">
          A ready-to-work cloud virtual workstation: a full Windows desktop with a dedicated NVIDIA RTX GPU and your
          design software already installed, streamed to your own PC through the Coreframe Connect app.
        </p>
      </div>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 lg:grid-cols-4" aria-label="Coreframe at a glance">
        <Fact k="Full Windows desktop" v={vramRange ? `Dedicated RTX GPU, ${vramRange}` : "Dedicated RTX GPU"} />
        {rate ? (
          <Fact
            k={`${from ? "From " : ""}${rate}/hr`}
            v={currency === "USD" ? "Billed per minute" : "Incl. GST, billed per minute"}
          />
        ) : (
          <Fact k="Billed per minute" v="Nothing to cancel" />
        )}
        <Fact k="Ready in 4 clicks" v={`Streamed to the laptop you own, ${NODE.stream}`} />
        <Fact k="All data in India" v="Tier III data centre" />
      </ul>
      <details className="cf-answer group mx-auto mt-4 max-w-[52rem]">
        <summary className="mx-auto flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 text-[13.5px] font-medium text-ink-2 transition hover:text-ink [&::-webkit-details-marker]:hidden">
          <span aria-hidden className="text-[16px] leading-none transition-transform duration-200 group-open:rotate-45">+</span>
          Read the full answer
        </summary>
        <p className="mt-2 text-[16px] leading-[1.65] text-ink-2">
          Coreframe Cloud is a ready-to-work cloud virtual workstation: a full Windows desktop with a
          dedicated NVIDIA RTX GPU and design software such as D5 Render, Blender, Twinmotion and
          Unreal Engine already installed, streamed to your own PC through the Coreframe Connect app.
          It is ready in four clicks and billed per minute{price}, and the files you upload stay
          between sessions. The workstations are hosted in a Tier III data centre in India, and all
          infrastructure and customer data stay in India. Customers anywhere in the world use the same
          workstations.
        </p>
        <p className="mt-3 text-[14px] leading-[1.6] text-ink-2">
          <Link href="/virtual-workstation-vs-gpu-server" className={underline}>
            How a ready-to-work workstation differs from a bare GPU server, and common questions
          </Link>
        </p>
      </details>
    </section>
  );
}

function Get({ title, children, href, more }: { title: string; children: ReactNode; href?: string; more?: string }) {
  return (
    // The whole card is the tap target (the link's ::after covers it), so the
    // link line itself can stay one quiet line of text.
    <li className="relative flex min-w-0 flex-col rounded-[20px] bg-paper px-4 py-3.5 transition-shadow hover:shadow-[0_0_0_1px_var(--color-rule-strong)] sm:px-5 sm:py-4">
      <h3 className="font-heading text-[16px] leading-6 font-medium text-ink">{title}</h3>
      <p className="mt-1 text-[14px] leading-[1.5] text-ink-2">{children}</p>
      {href && more ? (
        <Link href={href} className="mt-auto pt-2 text-[13px] font-semibold tracking-[0.02em] text-ink after:absolute after:inset-0 after:rounded-[20px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ink">
          {more}&nbsp;<span aria-hidden>→</span>
        </Link>
      ) : null}
    </li>
  );
}

/**
 * Screen 2: how it works and what you get. The workflow reel carries "how"
 * (muted autoplay in view on a desktop; on smaller screens a row that opens
 * it, so a phone never autoplays a minute of video), with the three steps
 * beside it; then the machine as six short cards.
 */
export function HowAndWhat({
  card,
  currency,
  ladder,
  storage,
}: {
  card: RateCard | null;
  currency: Currency;
  ladder: LadderRanges | null;
  storage: StorageTerms;
}) {
  const usd = currency === "USD";
  const steps = ["Sign up with email and mobile", usd ? "Top up by card" : "Top up by UPI or card", "Pick a GPU and launch it from the app"];
  const disk = ladderDisk(card, currency);
  const d0 = disk?.options[0] ?? null;
  const diskGpu = disk ? publicGpus(card).find((g) => g.slug === disk.gpuSlug) : null;
  const many = (ladder?.count ?? 0) > 1;
  return (
    <section className="bg-tint-blue" aria-labelledby="how-it-works" data-cf-section="how-what">
      <div className={`${WRAP} ${STEP} grid items-center gap-8 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-12`}>
        <div className="hidden lg:block">
          <ExplainerVideo
            video="faq"
            currency={currency}
            where="home_how"
            preload="metadata"
            caption="How Coreframe works, start to finish (1 min)"
          />
        </div>
        <div className="min-w-0">
          <h2 id="how-it-works" className="cf-section-title">
            Three steps. Then it <span className="cf-hl-marker">feels local</span>.
          </h2>
          <ol data-cf-steps="" className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-3">
            {steps.map((t, i) => (
              <li key={t} className="flex items-center gap-3 text-[15px] leading-5 text-ink">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink font-heading text-[14px] text-white">{i + 1}</span>
                {t}
              </li>
            ))}
          </ol>
          <ExplainerVideoButton video="faq" currency={currency} where="home_how_tile" label="Watch how it works (1 min)" className="mt-5 lg:hidden" />

          <p className={`${EYEBROW} mt-7`}>What you get</p>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <Get title={ladder ? ladder.gpu : "A dedicated GPU"} href="#build" more="See each GPU's price">
              {ladder
                ? `${many ? "Your choice of GPU, a whole card each" : "A whole card, not a shared slice of one"}. ${ladder.vram} VRAM, ${ladder.cpu}, ${ladder.ram} RAM.`
                : "A whole card, not a shared slice of one."}
            </Get>
            <Get title="Your software, installed" href="/apps" more="Everything preinstalled">
              Unreal Engine, D5 Render, Blender and Twinmotion preinstalled. Lumion and Enscape on your own licence.
            </Get>
            {d0 ? (
              <Get title="My disk" href="#build" more="Add it to your order">
                Your own Windows kept between sessions: your apps and settings stay installed. {d0.sizeGb} GB
                {diskGpu ? ` on the ${shortGpuName(diskGpu.name)}` : ""}, {formatMoney(d0.price, currency)} a month.
              </Get>
            ) : null}
            <Get title="Your files stay" href="/how-to-use" more="How a session works">
              {storage.paidGb} GB of your own storage, kept between sessions, on storage in India.
            </Get>
            <Get title="Private and secure" href="/trust" more="Security and data">
              Each GPU belongs to one customer at a time, the desktop is streamed over an encrypted private network, and
              the workstation is wiped after every session.
            </Get>
            <Get title="For studios" href="/enterprise" more="Team plans">
              Shared cloud storage for the whole team, one shared pool of hours, a login for each person, one bill.
            </Get>
          </ul>
        </div>
      </div>
    </section>
  );
}

/**
 * Screen 3 opens here: "Build your workstation" on the page itself, with the
 * receipt and the yellow Pay (signed out: "Sign up and pay"), the same
 * builder as /pricing. No reel beside it: screen 2 carries the reel. On
 * phones the pay bar appears once the builder has been reached.
 */
export function BuildSection({ data, fromRate, currency }: { data: VisitorBuilderData; fromRate?: string; currency: Currency }) {
  return (
    <section id="build" className={`${WRAP} scroll-mt-20 pt-9 sm:pt-12`} aria-labelledby="home-build-title" data-cf-section="builder">
      <h2 id="home-build-title" className="cf-section-title">Build your workstation</h2>
      <p className="mt-2 text-[15px] leading-6 text-ink-2 sm:text-[16px]">
        {fromRate ? `GPU workstations ${fromRate} an hour, ` : "GPU workstations "}
        {currency === "USD" ? "no GST" : "GST included"}, billed per minute. Pay here, then start in the Connect app.
      </p>
      <div className="mt-5">
        <PayBuilder data={data} where="home_builder" layout={{ heading: null, headingId: "home-build", stickyBar: "fixed", stickyFrom: "reached" }} />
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
    <section id="faq" className={`${WRAP} scroll-mt-24 ${STEP}`} aria-labelledby="home-faq" data-cf-section="faq">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="home-faq" className="cf-section-title">Straight answers.</h2>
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
    <p className={`${WRAP} pt-6 text-[14px] leading-[1.9] text-ink-2`}>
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
