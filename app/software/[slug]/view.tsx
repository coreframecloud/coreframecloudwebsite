import type { Metadata } from "next";
import { ViewContent } from "@/components/analytics/view-content";
import Link from "next/link";
import { GenImage, OwnImage } from "@/components/visuals/media";
import { PageHeroBg } from "@/components/page-hero-bg";
import { StreamDiagram, FileSyncDiagram } from "@/components/visuals/diagrams";
import { notFound } from "next/navigation";
import {
  SOFTWARE_PAGES,
  softwarePage,
  type SoftwarePage,
} from "@/lib/software-pages";
import {
  adhocRate,
  cheapestGpu,
  getRateCard,
  hoursLabel,
  introOfferFaq,
  introOfferFor,
  ladderRanges,
  pricingFaqAnswer,
  worldwidePriceFaq,
  storageSpec,
  type RateCard,
  introPrice,
} from "@/lib/rate-card";
import { GpuLadder } from "@/components/pricing/gpu-ladder";
import { PayBuilder } from "@/components/pricing/pay-builder";
import { OfferLadder } from "@/components/pricing/offer-ladder";
import { PayrollBand } from "@/components/home/payroll-band";
import { LicenceNotice } from "@/components/licence/licence-notice";
import type { Currency } from "@/lib/money";
import { NODE } from "@/lib/node-spec";
import { LastUpdated, SpecTable } from "@/components/gpu/spec-table";
import { SOFTWARE_CONTENT_DATE } from "@/lib/page-dates";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbList, faqPage, OG_IMAGE, softwareServiceLd } from "@/lib/seo";
import { MeasuredFacts } from "@/components/gpu/measured-facts";
import { softwareFacts } from "@/lib/software-facts";
import { billingSentence, introBonusPhrase } from "@/lib/rate-card";
import { GpuCineBand } from "@/components/gpu-cine-band";
import { GPU_HEROES } from "@/lib/gpu-heroes";
import { Pointers, ReadMore, type Pointer } from "@/components/visuals/pointers";
import { AtAGlance, glanceProps } from "@/components/home/redesign/at-a-glance";
import { Reveal } from "@/components/home/redesign/reveal";
import { HowItWorksStrip, MemoryLadder } from "@/components/visuals/gpu-infographics";
import { softwareStart } from "@/lib/software-start";
import { SoftwareFitPanel, SoftwarePickSection, SoftwareStartEnd, SoftwareStartHero } from "@/components/software/software-start";
import { FaqList } from "@/components/ui/faq-list";

/**
 * `related` may name a top-level landing page as well as a /software slug.
 *
 * Until 10 Oct 2026 it could only resolve /software slugs, and three pages
 * listed "d5-render-cloud-workstation" -- which lives at the top level -- so
 * the link was silently filtered out. The strongest page on the site (D5
 * ranks 4-10 in Search Console) was getting no links from its siblings.
 */
const LANDING_LINKS: Record<string, string> = {
  "d5-render-cloud-workstation": "D5 Render cloud workstation",
  "lumion-cloud-gpu": "Lumion on a GPU workstation",
  "enscape-cloud-gpu": "Enscape on a GPU workstation",
  "cloud-rendering-for-architects": "Cloud rendering for architects",
  "architectural-visualization": "Architectural visualization: every tool, by job",
  "video-animation-rendering": "Video and animation rendering",
  "d5-render-vs-local-gpu": "Renting a workstation vs buying one",
  "vram-for-architectural-rendering": "Is 8 GB of VRAM enough?",
  "cloud-workstation-vs-render-farm": "Cloud workstation vs render farm",
  "coreframe-vs-irender": "Coreframe vs iRender",
  // Free tool (AEO week 9 Nov 2026): linked from the CAD/BIM pages.
  "dwg-check": "Free DWG dimension checker (no AutoCAD needed)",
};

/**
 * One landing page per application, rendered from lib/software-pages.ts.
 *
 * Rendered twice (owner, 18 Oct 2026: one currency per visitor): as
 * /software/<slug> in rupees and /usd/software/<slug> in dollars; proxy.ts
 * rewrites a visitor outside India to the second. Both page files are thin
 * wrappers around this view.
 *
 * Deliberately a separate route from the older top-level [slug] pages: those
 * are short SEO stubs, these are full answers with FAQ schema. Keeping them
 * apart means the stub renderer does not have to grow conditionals, and a
 * future consolidation is a data move rather than a rewrite.
 *
 * Statically generated — these change when we edit the data, not per request,
 * and a crawler should never wait on a render.
 */

export function softwareStaticParams() {
  return SOFTWARE_PAGES.map((p) => ({ slug: p.slug }));
}

export function softwareMetadata(slug: string, currency: Currency): Metadata {
  const page = softwarePage(slug, currency);
  if (!page) return { title: "Page not found" };
  return {
    title: page.absoluteTitle ? { absolute: page.absoluteTitle } : (page.metaTitle ?? page.title),
    description: page.description,
    alternates: { canonical: `/software/${page.slug}` },
    openGraph: {
      images: [OG_IMAGE],
      title: page.title,
      description: page.description,
      type: "article",
    },
  };
}


/**
 * One picture per software page. Generated images (Gemini) are labelled by
 * GenImage.
 */
/** Side picture for a page without its own sci-fi hero (lib/gpu-heroes.ts
 *  covers every slug today; this stays as the fallback). */
type Hero = { src: string; alt: string; w: number; h: number; generated: boolean; caption?: string };
const G = (src: string, alt: string): Hero => ({ src: `/visuals/${src}`, alt, w: 1600, h: 914, generated: true });

const HERO_BY_SLUG: Record<string, Hero> = {
  "revit-cloud-workstation": G("gen-architect-client-walkthrough-16x9.webp", "An architect walking clients through a 3D model"),
  "3ds-max-cloud-workstation": G("gen-visualiser-home-16x9.webp", "A 3D visualiser working on a laptop at home"),
  "sketchup-cloud-workstation": G("gen-designer-cafe-laptop-16x9.webp", "An interior designer working on a laptop in a cafe"),
  "blender-cloud-workstation": G("gen-motion-designer-desk-16x9.webp", "A motion designer at his desk"),
  "twinmotion-cloud-workstation": G("gen-architects-big-screen-16x9.webp", "Two architects discussing a building walkthrough on a wall screen"),
  "vray-cloud-rendering": G("gen-visualisers-review-16x9.webp", "Two visualisers reviewing stills together at a studio desk"),
  "rhino-cloud-workstation": { src: "/visuals/gen-student-architecture-4x5.webp", alt: "An architecture student with a laptop and models", w: 1000, h: 1286, generated: true },
  "after-effects-premiere-cloud-workstation": G("gen-motion-designer-desk-16x9.webp", "A motion designer at his desk"),
  default: G("gen-designer-cafe-laptop-16x9.webp", "A designer working on a thin laptop"),
};

/**
 * The hourly rate in the visitor's currency (owner, 18 Oct 2026: one
 * currency per visitor), from the rate card. Null when the control plane is
 * unreachable: no price is better than a stale one.
 */
function liveRate(card: RateCard | null, currency: Currency): { rate: string; tax: string; perMinute: boolean } | null {
  const rate = adhocRate(card, currency);
  if (rate == null) return null;
  return {
    rate,
    tax: currency === "USD" ? "no GST" : "incl. GST",
    perMinute: card?.billing_granularity === "per_minute",
  };
}

/** The answer-first passage for the GPU rental page, lowest price first. */
function rentalAnswer(card: RateCard | null, currency: Currency): string | null {
  const r = liveRate(card, currency);
  if (!r) return null;
  const intro = introOfferFor(card, currency);
  // The ladder (owner, 21 Oct 2026): "from" the cheapest public GPU's rate.
  const ladder = ladderRanges(card);
  const many = (ladder?.count ?? 0) > 1;
  const gpu = cheapestGpu(card);
  const machine = many
    ? `a GPU workstation running ${NODE.os} (${ladder!.gpu}, ${ladder!.vram} VRAM)`
    : `a ${gpu?.name ?? "GPU"} workstation running ${NODE.os} (${ladder?.vram ?? NODE.vram})`;
  const billed = r.perMinute ? ", billed per minute" : "";
  const from = many ? "from " : "";
  return [
    intro
      ? `Your first ${introPrice(intro)} top-up buys ${hoursLabel(intro.hours)} of ${many ? `a ${gpu?.name ?? "GPU"} workstation running ${NODE.os}` : machine}${introBonusPhrase(intro) ? `, because new customers get ${introBonusPhrase(intro)}` : ""}. After that it is ${from}${r.rate} an hour ${r.tax}${billed}.`
      : `${machine.charAt(0).toUpperCase()}${machine.slice(1)} costs ${from}${r.rate} an hour, ${r.tax}${billed}.`,
    `Hosted in ${NODE.location}, streamed to your laptop with the Coreframe Connect app.`,
  ].join(" ");
}

/**
 * The GPU rental hero as pointers (owner, 31 Oct 2026: "a lot of text by the
 * spaceship image... do it as pointers"). Every pointer restates the intro,
 * the answer passage or the "why" list; the prices are the live rate card's,
 * in the visitor's currency, and drop out when it is unreachable. The full
 * wording stays below in a <details>.
 */
function rentalPointers(card: RateCard | null, currency: Currency, priceInHero = true): Pointer[] {
  const r = liveRate(card, currency);
  const intro = introOfferFor(card, currency);
  const many = (ladderRanges(card)?.count ?? 0) > 1;
  const usd = currency === "USD";
  return [
    { lead: `A real ${NODE.os.split(" ")[0]} RTX desktop`, line: "Streamed to the computer you already own." },
    // The hourly price and the first top-up moved into the hero's price block
    // above the pointers (11 Nov 2026: price first, one action); shown there,
    // not twice. They stay in the answer passage in the <details>.
    ...(r && !priceInHero
      ? [{ lead: `${many ? "From " : ""}${r.rate} an hour`, line: `${r.tax.charAt(0).toUpperCase()}${r.tax.slice(1)}${r.perMinute ? ", billed per minute" : ""}.` }]
      : []),
    ...(intro && !priceInHero ? [{ lead: `${introPrice(intro)} = ${hoursLabel(intro.hours)}`, line: "On your first top-up." }] : []),
    usd
      ? { lead: "Hosted in India", line: "Low latency in and near India, billed in US dollars." }
      : { lead: "Hosted in India", line: "Low latency for Indian users, GST invoices." },
    { lead: "Your files stay", line: "Persistent NAS storage between sessions." },
    { lead: "No setup fee", line: "No monthly minimum on pay-as-you-go." },
  ];
}

/** The fixed facts of every node; the GPU rows and prices are the ladder
 *  (<GpuLadder/>, from the rate card; owner, 21 Oct 2026). */
function specRows(card: RateCard | null): [string, string][] {
  const gpu = cheapestGpu(card);
  return [
    ["Storage", gpu ? `${storageSpec(gpu.storage_gb)} NVMe` : NODE.disk],
    ["Operating system", NODE.osShort],
    ["Location", NODE.locationShort],
  ];
}

export default async function SoftwareView({ slug, currency }: { slug: string; currency: Currency }) {
  const page = softwarePage(slug, currency);
  if (!page) notFound();

  const related = page.related
    .map((slug): { href: string; label: string } | null => {
      const sw: SoftwarePage | undefined = softwarePage(slug, currency);
      if (sw) return { href: `/software/${sw.slug}`, label: sw.title };
      if (LANDING_LINKS[slug]) return { href: `/${slug}`, label: LANDING_LINKS[slug] };
      return null;
    })
    .filter((r): r is { href: string; label: string } => r !== null);

  // The price and the intro offer come from the live rate card, never from
  // the page data, and are dropped (not blanked) when it is unreachable.
  const card = await getRateCard();
  const priceAnswer = pricingFaqAnswer(card, currency);
  const worldwide = worldwidePriceFaq(card, currency);
  const intro = introOfferFaq(card, currency);
  // Price first, one action, account at Start (owner, 10-11 Nov 2026).
  const start = softwareStart(page.slug, card, currency);
  const where = `sw_${page.slug.replace(/-cloud-(workstation|rendering)$/, "")}`;
  const gpuFaq =
    start.fit && start.rec
      ? {
          q: `What GPU do I need for ${start.fit.app}?`,
          a: `For ${start.fit.app} we recommend the ${start.rec.name} with ${start.rec.vram} GB of VRAM. ${start.fit.gpu.why} Every card on the price list runs it; you pick the card when you start.`,
        }
      : null;
  const faqs = [
    ...page.faqs,
    ...(gpuFaq && !page.faqs.some((f) => /(what|which) gpu|need a gpu/i.test(f.q)) ? [gpuFaq] : []),
    ...(priceAnswer ? [{ q: "How much does a Coreframe workstation cost?", a: priceAnswer }] : []),
    // AEO plan A12 (6 Nov 2026): the worldwide answer, in this copy's currency only.
    ...(worldwide ? [worldwide] : []),
    ...(intro ? [intro] : []),
  ];

  const answer = page.livePrice === "answer" ? rentalAnswer(card, currency) : null;
  // The GPU rental page (the nav's "GPU workstations"): pointers + bubbles.
  const pointers = page.livePrice === "answer" ? rentalPointers(card, currency) : null;

  const hero = HERO_BY_SLUG[page.slug] ?? HERO_BY_SLUG.default;
  const heroBg = GPU_HEROES[page.slug];
  // The application's identity and its measured-facts rows (lib/software-facts.ts).
  const facts = softwareFacts(page.slug);
  const appName = facts?.app ?? "it";
  return (
    <>
    <section className="cf-section cf-pagehero px-5">
      {heroBg ? <PageHeroBg image={heroBg} /> : null}
      <div className={heroBg ? "cf-wide" : "cf-wide grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]"}>
        <div className={heroBg ? "min-w-0 max-w-[620px]" : "min-w-0"}>
          <h1 className="cf-display">{page.h1 ?? page.title}</h1>
          {/* Price first and ONE big action, on the first phone screen (owner, 10-11 Nov 2026). */}
          <SoftwareStartHero data={start} where={where} appName={start.fit?.app} />
          {pointers ? (
            <>
              <Pointers items={pointers} className="mt-7" />
              <ReadMore className="mt-5">
                <p className="cf-lead mt-2">{page.intro}</p>
                {answer ? <p className="cf-section-copy mt-4">{answer}</p> : null}
              </ReadMore>
            </>
          ) : (
            <>
              <p className="cf-lead mt-7">{page.intro}</p>
              {answer ? <p className="cf-section-copy mt-5">{answer}</p> : null}
            </>
          )}
          {/* The hero's "Sign up / Pricing" pair and the GPU page's "Pick a GPU and launch"
              link were replaced by the one Start above (11 Nov 2026). */}
          {/* Every page carries a byline and date (GEO check 18 Oct 2026). Pages
              without their own lastUpdated were last edited 11 Oct 2026. */}
          <LastUpdated date={page.lastUpdated ?? SOFTWARE_CONTENT_DATE} path={`/software/${page.slug}`} className="mt-6" />
        </div>
        {heroBg ? null : hero.generated ? (
          <GenImage src={hero.src} alt={hero.alt} width={hero.w} height={hero.h} sizes="(max-width: 1024px) 100vw, 480px" parallax priority />
        ) : (
          <OwnImage src={hero.src} alt={hero.alt} width={hero.w} height={hero.h} caption={hero.caption} sizes="(max-width: 1024px) 100vw, 480px" />
        )}
      </div>
    </section>
    {pointers ? (
      // Pick a GPU and pay, right under the hero (owner, 1 Dec 2026: the
      // pricing page's design language): "Build your workstation" with the
      // receipt and yellow Pay (signed out: "Sign up and pay"), the workflow
      // reel on desktop, then the GPU list whose Choose buttons drive it.
      <section id="pick-a-gpu-section" className="cf-section scroll-mt-20 px-5 pb-0" aria-labelledby="pick-a-gpu">
        <div className="mx-auto w-full max-w-[1180px]">
          <h2 id="pick-a-gpu" className="cf-section-title scroll-mt-24">Pick a GPU and pay.</h2>
          {start.builder ? (
            <div id="build" className="mt-5 scroll-mt-24">
              <PayBuilder
                data={start.builder}
                where={`${where}_builder`}
                layout={{ heading: null, stickyBar: "fixed", reel: { where: `${where}_builder` }, initialGpu: start.defaultSlug }}
              />
            </div>
          ) : null}
        </div>
        <div className="cf-col mt-12">
          <MemoryLadder card={card} />
          <div className="mt-6"><GpuLadder card={card} currency={currency} compact {...(start.builder ? { choose: true } : { launch: { location: "gpu_page_ladder" } })} licence="full" /></div>
          <details className="group mt-4 rounded-[20px] border border-rule px-5">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink [&::-webkit-details-marker]:hidden">
              Storage, system and location
              <span aria-hidden className="text-ink-3 transition group-open:rotate-45">+</span>
            </summary>
            <div className="pb-4">
              <SpecTable rows={specRows(card)} caption="The workstation you rent: storage, system and location" />
            </div>
          </details>
        </div>
      </section>
    ) : null}
    {pointers ? (
      // The offer ladder, below the builder and the GPU list (never above).
      <OfferLadder card={card} currency={currency} className="cf-section px-5 pb-0" />
    ) : null}
    {pointers ? (
      // The payroll tagline after the hero and the GPU list (owner, 11 Nov 2026);
      // the list stays right under the hero (owner, 31 Oct 2026).
      <PayrollBand location="gpu_page_payroll_band" className="cf-section" />
    ) : null}
    {pointers ? (
      // The home page's at-a-glance bubbles (owner, 31 Oct 2026), same
      // component, same live price and VRAM range.
      <section className="cf-section px-5" aria-labelledby="at-a-glance">
        <div className="cf-wide">
          <h2 id="at-a-glance" className="cf-section-title">At a glance.</h2>
          <Reveal className="mt-8">
            <AtAGlance {...glanceProps(card, currency)} />
          </Reveal>
        </div>
      </section>
    ) : null}
        {/* The cinema band (owner, 16 Oct 2026): the sci-fi hero's look carried
        down the page. Details and FAQ below stay light. */}
    {/* The GPU workstations page drops the testimonial carousel (owner,
        31 Oct 2026: "shorten it"); every other page keeps it. */}
    <GpuCineBand page={page.slug} testimonials={!pointers}>
      {pointers ? (
        // GPU workstations page (owner, 31 Oct 2026): "Why rent a GPU for
        // this" removed (its facts are in the hero pointers and the bubbles;
        // it carried no schema, and llms-full.txt still lists page.why), and
        // the two diagrams became one three-step strip.
        <section className="cf-wide" aria-labelledby="how-it-works">
          <h2 id="how-it-works" className="cf-section-title">How it works.</h2>
          <HowItWorksStrip className="mt-6" />
        </section>
      ) : (
        <>
      <section className="cf-wide">
        <h2 className="cf-section-title">Why rent a GPU for this.</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {page.why.map((point) => (
            <div key={point} className="cf-card cfh-lift text-[15px] leading-6 break-words text-ink-2">
              {point}
            </div>
          ))}
        </div>
      </section>

      {/* How it works, as two animated diagrams instead of paragraphs. */}
      <section className="cf-wide mt-14 grid gap-6 lg:grid-cols-2">
        <div className="rounded-[24px] bg-tint-blue p-6">
          <p className="mb-3 text-[13px] font-semibold tracking-[0.06em] text-ink-2 uppercase">Your laptop, our workstation</p>
          <StreamDiagram />
        </div>
        <div className="rounded-[24px] bg-tint-mint p-6">
          <p className="mb-3 text-[13px] font-semibold tracking-[0.06em] text-ink-2 uppercase">Files wait on your drive</p>
          <FileSyncDiagram />
        </div>
      </section>

        </>
      )}
    </GpuCineBand>
    <main className="cf-gpu-page cf-section px-5">
      <ViewContent name={page.metaTitle ?? page.title} category="workstation" />
      <JsonLd data={faqPage(faqs)} />
      <JsonLd data={breadcrumbList([{ name: page.metaTitle ?? page.title, path: `/software/${page.slug}` }])} />
      <JsonLd
        data={softwareServiceLd({
          slug: page.slug,
          path: `/software/${page.slug}`,
          name: page.metaTitle ?? page.title,
          description: page.description,
          card,
        })}
      />

      {/* "The machine." moved up under the hero as "Pick a GPU and launch." (31 Oct 2026). */}

      {/* Preinstalled vs bring your own licence, and the recommended card (11 Nov 2026). */}
      {pointers ? null : <SoftwareFitPanel data={start} />}

      {pointers ? (
        // One accordion for the long answers (owner, 31 Oct 2026): the
        // callouts, the detail sections and the licensing note, all still in
        // the HTML.
        <section className="cf-col mt-12" aria-labelledby="more-details">
          <h2 id="more-details" className="cf-section-title">More details.</h2>
          <div className="mt-6 divide-y divide-rule rounded-[24px] border border-rule">
            {page.callouts?.map((c) => (
              <details key={c.h2} className="group px-5 sm:px-6">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-medium text-ink [&::-webkit-details-marker]:hidden">
                  {c.h2}
                  <span aria-hidden className="text-ink-3 transition group-open:rotate-45">+</span>
                </summary>
                <p className="pb-5 text-[15px] leading-6 break-words text-ink-2">
                  {c.body}
                  {c.link ? (
                    <>
                      {" "}
                      <Link href={c.link.href} className="text-ink underline underline-offset-4">{c.link.label}</Link>.
                    </>
                  ) : null}
                </p>
              </details>
            ))}
            {page.sections?.map((section) => (
              <details key={section.h2} className="group px-5 sm:px-6">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-medium text-ink [&::-webkit-details-marker]:hidden">
                  {section.h2}
                  <span aria-hidden className="text-ink-3 transition group-open:rotate-45">+</span>
                </summary>
                {section.body.map((para) => (
                  <p key={para} className="pb-4 text-[15px] leading-6 break-words text-ink-2">{para}</p>
                ))}
              </details>
            ))}
            <details className="group px-5 sm:px-6">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-medium text-ink [&::-webkit-details-marker]:hidden">
                Licensing
                <span aria-hidden className="text-ink-3 transition group-open:rotate-45">+</span>
              </summary>
              <p className="text-[15px] leading-6 break-words text-ink-2">{page.licence}</p>
              <Link href="/apps" className="mb-3 inline-flex min-h-[44px] items-center text-sm text-blue underline underline-offset-4">
                See what is preinstalled →
              </Link>
            </details>
          </div>
        </section>
      ) : null}

      {!pointers && page.callouts?.map((c) => (
        <section key={c.h2} className="cf-col mt-16">
          <h2 className="cf-section-title">{c.h2}</h2>
          <p className="cf-section-copy mt-4">
            {c.body}
            {c.link ? (
              <>
                {" "}
                <Link href={c.link.href} className="text-ink underline underline-offset-4">
                  {c.link.label}
                </Link>
                .
              </>
            ) : null}
          </p>
        </section>
      ))}

      {/* What it costs per hour, on every software page (SEO plan 22 Oct
          2026): the GPU ladder from the live rate card, the visitor's currency
          only, and the billing sentence from the API's own fields. The GPU
          rental page already shows the ladder in its answer passage. */}
      {/* What it costs per hour, on every software page (SEO plan 22 Oct 2026), now
          the price-first picker (11 Nov 2026): every live card with its price in the
          visitor's currency only, the recommended one chosen, and Start. */}
      {page.livePrice !== "answer" ? (
        <SoftwarePickSection
          data={start}
          currency={currency}
          where={where}
          title={`What ${appName} costs per hour here.`}
          className="mt-16"
          footnote={
            <>
            <LicenceNotice variant="short" className="mb-3" />
            {/* licence notice (11 Nov 2026): the licence statement from branch gpu-product-1110
                (<LicenceNotice variant="short" />, which that branch hangs under the old
                <GpuLadder licence="short" /> here) belongs on this line when both merge. */}
            <p>
              {facts?.preinstalled
                ? `${appName} is already on the machine, so no paid minutes go on installing it. `
                : `You sign in to ${appName} with your own licence; the price is for the machine. `}
              {billingSentence(card, currency)}{" "}
              <Link href="/pricing" className="text-ink underline underline-offset-4">
                Full pricing
              </Link>
              .
            </p>
            </>
          }
        />
      ) : null}

      {facts ? <MeasuredFacts app={facts.app} rows={facts.measured} className="cf-col mt-16" /> : null}

      {!pointers && page.sections?.length ? (
        <section className="cf-col mt-16">
          <h2 className="cf-section-title">The details.</h2>
          <div className="mt-6 divide-y divide-rule rounded-[24px] border border-rule">
            {page.sections.map((section) => (
              <details key={section.h2} className="group px-6 py-3">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink [&::-webkit-details-marker]:hidden">
                  {section.h2}
                  <span aria-hidden className="text-ink-3 transition group-open:rotate-45">+</span>
                </summary>
                {section.body.map((para) => (
                  <p key={para} className="mt-3 text-[15px] leading-6 break-words text-ink-2">
                    {para}
                  </p>
                ))}
              </details>
            ))}
          </div>
        </section>
      ) : null}

      {pointers ? null : (
      <section className="cf-col mt-16">
        <div className="cf-note">
          <p className="text-[15px] leading-6 break-words text-ink-2"><span className="font-semibold text-ink">Licensing. </span>{page.licence}</p>
          <Link href="/apps" className="mt-2 inline-flex min-h-[44px] items-center text-sm text-blue underline underline-offset-4">
            See what is preinstalled →
          </Link>
        </div>
        {page.teamPlansLink ? (
          <p className="mt-5 text-[15px] leading-6 text-ink-2">
            Studio of 3 or more?{" "}
            <Link href="/enterprise" className="text-ink underline underline-offset-4">
              Team plans
            </Link>{" "}
            share one pool of hours and one {currency === "USD" ? "invoice" : "GST invoice"}.
          </p>
        ) : null}
      </section>
      )}

      <section className={`cf-col ${pointers ? "mt-12" : "mt-16"}`}>
        <h2 className="cf-section-title">Questions.</h2>
        <FaqList items={faqs} className="mt-6" />
      </section>

      {/* The same one action at the foot, and on phones the sticky bar (11 Nov 2026). */}
      <SoftwareStartEnd data={start} where={where} className={pointers ? "mt-12" : "mt-16"} />

      {related.length > 0 && (
        <section className={`cf-col border-t border-rule ${pointers ? "mt-12 pt-6" : "mt-16 pt-8"}`}>
          {pointers ? (
            <details className="group">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink [&::-webkit-details-marker]:hidden">
                Related guides
                <span aria-hidden className="text-ink-3 transition group-open:rotate-45">+</span>
              </summary>
              <ul className="mt-2 flex flex-wrap gap-2">
                {related.map((r) => (
                  <li key={r.href} className="min-w-0">
                    <Link href={r.href} className="inline-flex min-h-[44px] items-center rounded-full border border-rule px-4 text-[14px] break-words text-ink hover:border-ink">
                      {r.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ) : (
          <>
          <p className="cf-eyebrow mb-4 text-[13px]">Related</p>
          <ul className={pointers ? "flex flex-wrap gap-2" : "space-y-1"}>
            {related.map((r) => (
              <li key={r.href} className="min-w-0">
                <Link
                  href={r.href}
                  className={
                    pointers
                      ? "inline-flex min-h-[44px] items-center rounded-full border border-rule px-4 text-[14px] break-words text-ink hover:border-ink"
                      : "inline-flex min-h-[44px] items-center break-words text-blue underline-offset-4 hover:underline"
                  }
                >
                  {r.label}
                </Link>
              </li>
            ))}
          </ul>
          </>
          )}
        </section>
      )}
    </main>
    </>
  );
}
