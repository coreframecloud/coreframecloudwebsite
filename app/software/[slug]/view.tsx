import type { Metadata } from "next";
import { RenderFasterLink } from "@/components/guides/render-faster-link";
import { ViewContent } from "@/components/analytics/view-content";
import Link from "next/link";
import { GenImage, OwnImage } from "@/components/visuals/media";
import { PageHeroBg } from "@/components/page-hero-bg";
import { notFound } from "next/navigation";
import {
  SOFTWARE_PAGES,
  softwarePage,
  type SoftwarePage,
} from "@/lib/software-pages";
import {
  adhocRate,
  getRateCard,
  hoursLabel,
  introOfferFaq,
  introOfferFor,
  ladderRanges,
  pricingFaqAnswer,
  type RateCard,
  introPrice,
} from "@/lib/rate-card";
import { PayBuilder } from "@/components/pricing/pay-builder";
import { StartSmallLine } from "@/components/pricing/start-small-line";
import { starterOfferFor } from "@/lib/starter-offer";
import { OfferLadder } from "@/components/pricing/offer-ladder";
import { LicenceNotice } from "@/components/licence/licence-notice";
import type { Currency } from "@/lib/money";
import { CARD_FACTS, NODE } from "@/lib/node-spec";
import { ladderDisk, visitorBuilderData } from "@/lib/offer-ladder";
import { storageTerms } from "@/lib/storage-terms";
import { BANDWIDTH_SENTENCE } from "@/lib/streaming-terms";
import { LastUpdated } from "@/components/gpu/spec-table";
import { SOFTWARE_CONTENT_DATE } from "@/lib/page-dates";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbList, faqPage, OG_IMAGE, softwareServiceLd } from "@/lib/seo";
import { MeasuredFacts, MeasuredRunLine } from "@/components/gpu/measured-facts";
import { hasMeasured, softwareFacts } from "@/lib/software-facts";
import { billingPoints } from "@/lib/rate-card";
import { QuotesRow } from "@/components/software/quotes-row";
import { GPU_HEROES } from "@/lib/gpu-heroes";
import { Pointers, type Pointer } from "@/components/visuals/pointers";
import { softwareStart } from "@/lib/software-start";
import { SoftwarePickSection, SoftwareStartHero } from "@/components/software/software-start";
import { FaqList, type FaqItem } from "@/components/ui/faq-list";
import { PointerText } from "@/components/ui/pointer-text";
import { MY_DISK_QUESTION, myDiskFaq } from "@/components/pricing/my-disk-answer";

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

/**
 * The GPU workstations page's questions (owner, 1 Dec 2026: "keep only
 * questions customers actually ask"). Eight, each answered from the machines'
 * own facts: the rate card (prices, VRAM, RAM, vCPU, system disk, storage,
 * My disk), CPU_MODELS and CARD_FACTS (CPU name, Windows edition, the A4000's
 * scratch drive), and the streaming figures the site already publishes. A
 * figure the card does not carry drops its sentence. The search-phrased
 * questions this page had ("Where can I rent a GPU workstation in India?")
 * and the worldwide-price question no longer show on the page or in its
 * FAQPage data (they remain in lib/software-pages.ts).
 */
function rentalFaqs(card: RateCard | null, currency: Currency): { q: string; a: string }[] {
  const r = liveRate(card, currency);
  const many = (ladderRanges(card)?.count ?? 0) > 1;
  const gpus = visitorBuilderData(card, currency)?.gpus ?? [];
  const st = storageTerms(card);
  const scratch = card?.b2c_storage?.scratch_gb;
  const disk = ladderDisk(card, currency);
  const diskGpu = disk ? gpus.find((g) => g.slug === disk.gpuSlug) : null;
  // Pointers (owner, 1 Dec 2026): "Lead.\n- point", which FaqList draws as a list
  // and faqPage() sends to search engines as one plain paragraph.
  const pts = (lead: string, points: (string | null | false | undefined)[]) =>
    `${lead}\n${points.filter((x): x is string => Boolean(x)).map((x) => `- ${x}`).join("\n")}`;
  const cardLines = gpus.map((g) => {
    const f = CARD_FACTS[g.slug];
    return `${g.name}: ${g.spec.replace(" · ", ", ")}, ${g.cpu}${f ? `, ${f.os}` : ""}, ${g.disk} system disk${f?.extra ? ` and ${f.extra}` : ""}`;
  });
  const out: { q: string; a: string }[] = [
    {
      q: "Is it a render farm, or do I get a full desktop?",
      a: pts("A full desktop.", [
        "A Windows PC with a dedicated NVIDIA RTX GPU",
        "Streamed to your own computer through the Coreframe Cloud Connect app",
        "Open your own applications, work in the viewport, render",
        "A render farm only takes a finished file and sends back images",
      ]),
    },
    {
      // 2 Dec 2026: worded as people search it ("rent gpu india", "gpu on rent").
      q: currency === "USD" ? "How much does it cost to rent a GPU?" : "How much does it cost to rent a GPU in India?",
      a: pts(r ? `${many ? "From " : ""}${r.rate} an hour, ${r.tax}.` : "By the minute, from your wallet.", [
        ...billingPoints(card, currency),
        "Paid from your wallet, no subscription",
      ]),
    },
    {
      q: "What internet do I need?",
      a: pts(BANDWIDTH_SENTENCE, ["A stable connection matters as much as speed"]),
    },
    {
      q: "Where do my files live, and do they stay?",
      a: pts("On your own drive, in India.", [
        `${st.paidGb} GB on a paid account`,
        `Kept until ${st.retentionDays} days after your last paid top-up`,
        scratch ? `A ${scratch} GB scratch drive each session, cleared when it ends` : null,
        "Save to your drive, not to the desktop",
      ]),
    },
    {
      q: "Do I need to install anything? Does it work on a Mac?",
      a: pts("One app: Coreframe Cloud Connect.", [
        "For Windows or Mac",
        "Download it after signing up",
        "Sign in with the same email and start a workstation from it",
      ]),
    },
    {
      q: "Can I install my own software?",
      a: pts("Yes, during a session.", [
        "A one-time workstation is reset when the session ends",
        diskGpu ? `With My disk on the ${diskGpu.name}, your Windows, apps and settings stay` : null,
        "Commercial software runs on your own licence",
      ]),
    },
  ];
  // 12 Dec 2026 AEO check: ChatGPT left us out of "GPU on rent near Bangalore"
  // and "cheapest way to rent an RTX 5080 by the hour". No figures typed here.
  if (currency !== "USD") {
    out.push({
      q: "Is there a GPU on rent near Bangalore?",
      a: pts("Yes, with nothing to collect.", [
        "Coreframe is a Bengaluru company",
        "The workstation runs in a Tier II data centre in India",
        "Stream it to the laptop you already own",
        "Stop paying when you end the session",
      ]),
    });
  }
  if (gpus.some((g) => /5080/.test(g.name))) {
    out.push({
      q: "What is the cheapest way to rent an RTX 5080 by the hour?",
      a: pts("Pay only for the minutes you use.", [
        "The whole RTX 5080 is yours, in a Windows workstation",
        "Billed per minute of streaming, no monthly minimum",
        "A 20-minute test costs a third of the hourly rate",
        "Using it most days? A pack of hours lowers the rate",
      ]),
    });
  }
  if (cardLines.length) out.push({ q: "What GPU, CPU and RAM do I get?", a: pts("One customer per GPU: the whole card is yours.", cardLines) });
  const mine = myDiskFaq(card, currency);
  if (mine) out.push({ q: mine.q, a: mine.a });
  return out;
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
  // Pricing in other countries and currencies is not asked on these pages
  // (owner, 1 Dec 2026); the worldwide-price question stays on /pricing only.
  const faqs =
    page.livePrice === "answer"
      ? rentalFaqs(card, currency)
      : [
          ...page.faqs,
          ...(gpuFaq && !page.faqs.some((f) => /(what|which) gpu|need a gpu/i.test(f.q)) ? [gpuFaq] : []),
          ...(priceAnswer ? [{ q: "How much does a Coreframe workstation cost?", a: priceAnswer }] : []),
          ...(intro ? [intro] : []),
        ];

  // The page shows the My disk answer with its bold name, link and Connect
  // screenshot; the FAQPage data above keeps the same answer as plain text.
  const mineShown = myDiskFaq(card, currency);
  const shownFaqs: FaqItem[] = faqs.map((f) => (mineShown && f.q === MY_DISK_QUESTION ? { q: f.q, a: mineShown.node } : f));
  // What used to be the separate "More details" accordion, as rows of the same list.
  const body = "text-[15px] leading-7 break-words text-ink-2";
  const detailRows: FaqItem[] = [
    ...(page.livePrice !== "answer" && page.why.length
      ? [{
          q: "Why rent a GPU for this?",
          a: (
            <ul className="list-disc space-y-0.5 pl-5">
              {page.why.map((point) => (
                <li key={point}>{point.replace(/\.$/, "")}</li>
              ))}
            </ul>
          ),
        }]
      : []),
    ...(page.callouts ?? []).map((c) => ({
      q: c.h2,
      a: (
        <>
          <PointerText text={c.body} className={body} />
          {c.link ? (
            <p className="mt-1">
              <Link href={c.link.href} className="text-ink underline underline-offset-4">{c.link.label}</Link>
            </p>
          ) : null}
        </>
      ),
    })),
    ...(page.sections ?? []).map((sec) => ({
      q: sec.h2,
      a: (
        <>
          {sec.body.map((para) => (
            <PointerText key={para} text={para} className={`${body} [&+*]:mt-2`} />
          ))}
        </>
      ),
    })),
    {
      q: "Licensing",
      a: (
        <>
          <PointerText text={page.licence} className={body} />
          <p className="mt-1">
            <Link href="/apps" className="text-ink underline underline-offset-4">See what is preinstalled</Link>
          </p>
        </>
      ),
    },
  ];
  const allRows: FaqItem[] = [...shownFaqs, ...detailRows];
  // The GPU rental page (the nav's "GPU workstations"): pointers + bubbles.
  const pointers = page.livePrice === "answer" ? rentalPointers(card, currency) : null;

  const hero = HERO_BY_SLUG[page.slug] ?? HERO_BY_SLUG.default;
  const heroBg = GPU_HEROES[page.slug];
  // The application's identity and its measured-facts rows (lib/software-facts.ts).
  const facts = softwareFacts(page.slug);
  // The measured table is drawn only when at least one row holds a real figure.
  const measuredAny = hasMeasured(facts);
  const appName = facts?.app ?? "it";
  return (
    <>
    <section className="cf-pagehero cf-pagehero--tight px-5">
      {heroBg ? <PageHeroBg image={heroBg} /> : null}
      <div className={heroBg ? "cf-wide" : "cf-wide grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]"}>
        <div className={heroBg ? "min-w-0 max-w-[620px]" : "min-w-0"}>
          <h1 className="cf-display">{page.h1 ?? page.title}</h1>
          {/* Price first and ONE big action, on the first phone screen (owner, 10-11 Nov 2026). */}
          <SoftwareStartHero data={start} where={where} appName={start.fit?.app} />
          {pointers ? (
            <>
              {/* The "Read more" paragraph went on 1 Dec 2026 (owner). Its price
                  and first-top-up lines are in the price block above and in
                  "How am I billed?"; what it alone said is one pointer under
                  the questions below. */}
              <Pointers items={pointers} className="mt-7" />
            </>
          ) : (
            <>
              <PointerText text={page.intro} className="mt-6 text-[16px] leading-[1.55] text-ink-2 sm:text-[17px]" />
            </>
          )}
          {/* The hero's "Sign up / Pricing" pair and the GPU page's "Pick a GPU and launch"
              link were replaced by the one Start above (11 Nov 2026). */}
          {/* Every page carries a byline and date (GEO check 18 Oct 2026). Pages
              without their own lastUpdated were last edited 11 Oct 2026. */}
          <LastUpdated date={page.lastUpdated ?? SOFTWARE_CONTENT_DATE} path={`/software/${page.slug}`} className="mt-6" />
          {/* The "Configure your workstation" cue to the builder went on 20 Dec
              2026: the hero button above now leads to the home page story. */}
        </div>
        {heroBg ? null : hero.generated ? (
          <GenImage src={hero.src} alt={hero.alt} width={hero.w} height={hero.h} sizes="(max-width: 1024px) 100vw, 480px" parallax priority />
        ) : (
          <OwnImage src={hero.src} alt={hero.alt} width={hero.w} height={hero.h} caption={hero.caption} sizes="(max-width: 1024px) 100vw, 480px" />
        )}
      </div>
    </section>
    {/* 1 Dec 2026 (owner: two to three screens, an informed purchase): the
        builder with its receipt and yellow Pay comes right under the hero on
        EVERY software page (it was three screens down on the application
        pages), and what follows is said once. Gone from these pages: the
        payroll band and the at-a-glance bubbles (the hero already says both),
        the two "how it works" diagrams and the three-step strip (the workflow
        reel beside the builder shows it), and the closing "Start" button (the
        builder's own bar keeps Pay one tap away on phones). The long answers
        stay in the HTML inside one accordion. */}
    {pointers ? (
      <section id="pick-a-gpu-section" className="cf-band scroll-mt-20 px-5 pt-[clamp(32px,4vw,56px)]" aria-labelledby="pick-a-gpu">
        <div className="cf-page">
          <h2 id="pick-a-gpu" className="cf-section-title scroll-mt-24">Pick a GPU and pay.</h2>
          {/* The smaller start, one quiet line (23 Dec 2026): the builder opens on a full order. */}
          <StartSmallLine offer={starterOfferFor(card?.starter_offer, currency)} currency={currency} location={`${where}_builder`} className="mt-2" />
          {start.builder ? (
            <div id="build" className="mt-5 scroll-mt-24">
              <PayBuilder
                data={start.builder}
                where={`${where}_builder`}
                layout={{ heading: null, stickyBar: "fixed", reel: { where: `${where}_builder` }, initialGpu: start.defaultSlug }}
              />
            </div>
          ) : null}
          {/* The memory chart and the GPU card list that followed went on
              1 Dec 2026 (owner: redundant after the builder); each card's
              VRAM, RAM, CPU and system disk are on the builder's GPU choice. */}
        </div>
      </section>
    ) : (
      <div className="cf-band px-5 pt-[clamp(32px,4vw,56px)]">
        <SoftwarePickSection
          data={start}
          starter={starterOfferFor(card?.starter_offer, currency)}
          currency={currency}
          where={where}
          title={`What ${appName} costs per hour here.`}
          footnote={
            <>
              <LicenceNotice variant="short" className="mb-3" />
              <ul className="list-disc space-y-0.5 pl-5">
                <li>
                  {facts?.preinstalled
                    ? `${appName} is already on the machine: no paid minutes go on installing it`
                    : `You sign in to ${appName} with your own licence; the price is for the machine`}
                </li>
                <li>
                  <Link href="/pricing" className="text-ink underline underline-offset-4">
                    Full pricing
                  </Link>
                </li>
              </ul>
            </>
          }
        />
      </div>
    )}
    {/* The offers as one line of subtext, below the builder (never above it). */}
    <div className="px-5">
      <div className="cf-page">
        <OfferLadder card={card} currency={currency} />
        {pointers ? <LicenceNotice variant="short" className="mt-1" /> : null}
      </div>
    </div>

    {/* The cinema band (owner, 16 Oct 2026) on the application pages: the
        approved customer quotes. The GPU workstations page has none (owner,
        31 Oct 2026: "shorten it"). "Why rent a GPU for this" is the first row
        of the accordion below. */}
    {pointers ? null : <QuotesRow page={page.slug} />}

    <main className="cf-gpu-page cf-band px-5">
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

      {/* The "what's installed, what you bring" panel went on 1 Dec 2026 (second
          premium pass): the Licensing row and the first question below say the
          same thing. The measured figures keep the page's full width. */}
      {facts && measuredAny ? <MeasuredFacts app={facts.app} rows={facts.measured} className="cf-page min-w-0" /> : null}

      {/* ONE section (owner, 1 Dec 2026: "More details" and "Questions" were
          two): the questions first, then the long answers that used to be
          "More details" (why rent, the callouts, the detail sections,
          licensing) as rows of the same list. All of it stays in the HTML;
          the FAQPage data above carries the questions only. */}
      <section className={`cf-page ${measuredAny ? "mt-[clamp(28px,3.6vw,48px)]" : ""}`} aria-labelledby="questions">
        <h2 id="questions" className="cf-section-title">Questions.</h2>
        {pointers ? (
          <p className="mt-2 max-w-[60ch] text-[15px] leading-6 text-ink-2">
            Windows GPU workstations (visualization workstations for rendering and design), by the minute, from a Tier II data centre in India.
          </p>
        ) : null}
        <div className="mt-5 grid items-start gap-3 lg:grid-cols-2">
          <FaqList items={allRows.slice(0, Math.ceil(allRows.length / 2))} />
          <FaqList items={allRows.slice(Math.ceil(allRows.length / 2))} />
        </div>
        {/* No measured figure for this application yet: the table is not drawn,
            and this one line says how to ask for one. */}
        {facts && !measuredAny ? <MeasuredRunLine app={facts.app} className="mt-4" /> : null}
        {!pointers && page.teamPlansLink ? (
          <p className="mt-4 text-[15px] leading-6 text-ink-2">
            Studio of 3 or more?{" "}
            <Link href="/enterprise" className="text-ink underline underline-offset-4">
              Team plans
            </Link>{" "}
            share one pool of hours and one {currency === "USD" ? "invoice" : "GST invoice"}.
          </p>
        ) : null}
      </section>

      {related.length > 0 && (
        <section className="cf-page mt-8 border-t border-rule pt-5">
          <p className="text-[12.5px] font-semibold tracking-[0.12em] text-ink-2 uppercase">Related guides</p>
          <RenderFasterLink path={`/software/${page.slug}`} className="mt-2 text-ink" />
          <ul className="mt-3 flex flex-wrap gap-2">
            {related.map((r) => (
              <li key={r.href} className="min-w-0">
                <Link href={r.href} className="inline-flex min-h-[44px] items-center rounded-full border border-rule px-4 text-[14px] break-words text-ink hover:border-ink">
                  {r.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
    </>
  );
}
