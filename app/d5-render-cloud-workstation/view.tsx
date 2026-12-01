import type { Currency } from "@/lib/money";
import { OfferLadder } from "@/components/pricing/offer-ladder";
import { QuotesRow } from "@/components/software/quotes-row";
import { ScrollCue } from "@/components/ui/scroll-cue";
import { PageByline } from "@/components/seo/page-byline";
import { ViewContent } from "@/components/analytics/view-content";
import { PageHeroBg } from "@/components/page-hero-bg";
import { GPU_HEROES } from "@/lib/gpu-heroes";
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbList, OG_IMAGE, softwareServiceLd } from "@/lib/seo";
import { MeasuredFacts, MeasuredRunLine } from "@/components/gpu/measured-facts";
import { SOFTWARE_FACTS, hasMeasured } from "@/lib/software-facts";
import Link from "next/link";
import { BackgroundGlow } from "@/components/home/background-glow";
import {
  getRateCard,
  introOfferFaq,
  ladderRanges,
  pricingFaqAnswer,
} from "@/lib/rate-card";
import { softwareStart } from "@/lib/software-start";
import { SoftwarePickSection, SoftwareStartHero } from "@/components/software/software-start";
import { NODE } from "@/lib/node-spec";
import { BANDWIDTH_SENTENCE } from "@/lib/streaming-terms";
import { FaqList, type FaqItem } from "@/components/ui/faq-list";

/**
 * The D5 Render page, promoted out of the app/[slug] stub renderer.
 *
 * WHY. Search Console, 90 days to 18 Sep 2026: D5 is the strongest cluster we
 * have -- "d5 render cloud" at position 4, "d5 cloud" at 8.2, "d5 cloud render"
 * at 10 -- and every one of those impressions landed on 219 words of generic
 * copy with no FAQ schema, no specifics and no internal links. The queries were
 * already there; the page was not worth the click.
 *
 * THE URL IS UNCHANGED on purpose. /d5-render-cloud-workstation is indexed and
 * ranking; moving it to /software/ would trade a known position for a redirect.
 * A static route beats the [slug] dynamic route in Next's matcher, so this file
 * takes over the path and the stub entry has been deleted.
 *
 * FACTS. D5 Render is preinstalled on the image; the customer signs in with
 * their own D5 account. Prices come from the rate card, never typed. No render
 * times, no speed multiples, no capacity promises -- see the copy rules in
 * coreframe-outreach. VRAM and core counts are published specifications and are
 * the honest way to make the hardware point.
 */
// 19 Oct 2026: "d5 cloud" ranked around position 6 with no clicks, so the
// title now says it plainly. Was "D5 Render Cloud Workstation, RTX 5080".
// 22 Oct 2026: the "| Coreframe Cloud" suffix made it 66 characters and
// Google cut it; "| Coreframe" keeps the whole promise inside 60.
// The description has no currency or tax words, so both copies share it.
export function d5Metadata(): Metadata {
  return {
  title: { absolute: "Run D5 Render on a GPU Workstation by the Minute | Coreframe" },
  description:
    "D5 Render on a Windows GPU workstation with D5 preinstalled, billed per minute. Sign in with your D5 account; your files persist.",
  keywords: [
    "D5 Render cloud workstation",
    "D5 Render cloud GPU India",
    "run D5 Render without a gaming laptop",
    "D5 Render GPU workstation",
    "cloud PC for D5 Render",
  ],
  alternates: { canonical: "/d5-render-cloud-workstation" },
  openGraph: {
    images: [OG_IMAGE],
    title: "D5 Render GPU Workstation — by the minute",
    description:
      "A full Windows desktop with a workstation-class GPU, D5 Render preinstalled, billed per minute. Tier III data centre, India.",
    url: "https://www.coreframecloud.com/d5-render-cloud-workstation",
    type: "article",
  },
  };
}

/** The GPU, VRAM, CPU and RAM rows come from the live rate card's ladder
 *  (ladderSpecRows; owner, 21 Oct 2026); the rest are fixed facts of every node. */
const FIXED_SPECS: [string, string][] = [
  ["Disk", NODE.disk],
  ["OS", NODE.osShort],
  ["Access", `Coreframe Connect app, streamed at ${NODE.stream}`],
  ["Display driver", "WDDM, which D5 needs for real-time viewport work"],
  ["D5 Render", "Preinstalled; sign in with your own D5 account"],
  ["Project storage", "Persistent, separate from the machine"],
  ["Location", NODE.locationShort],
];

export default async function D5View({ currency }: { currency: Currency }) {
  const card = await getRateCard();
  const introFaq = introOfferFaq(card, currency);
  const priceAnswer = pricingFaqAnswer(card, currency);
  const ladder = ladderRanges(card);

  // Price first, one action, account at Start (owner, 10-11 Nov 2026).
  const start = softwareStart("d5-render-cloud-workstation", card, currency);
  const gpuFaq =
    start.fit && start.rec
      ? {
          q: `What GPU do I need for ${start.fit.app}?`,
          a: `For ${start.fit.app} we recommend the ${start.rec.name} with ${start.rec.vram} GB of VRAM. ${start.fit.gpu.why} Every card on the price list runs it; you pick the card when you start.`,
        }
      : null;
  const faqs: { q: string; a: string }[] = [
    {
      q: "Can I run D5 Render on a cloud workstation?",
      a: `Yes. Coreframe gives you a full Windows desktop (${NODE.os}) with a dedicated NVIDIA RTX GPU, and D5 Render is already installed on it. You sign in with your own D5 account, open your project and work in the live viewport the same way you would on a local machine. It's the full desktop application. You reach it through the Coreframe Connect app rather than a remote desktop, and the stream runs at ${NODE.stream}.`,
    },
    {
      q: "Is D5 Render included, or do I need my own licence?",
      a: "The application is installed for you, so you never spend paid minutes downloading it. The account is yours: you sign in with your own D5 credentials, and whatever plan you hold with D5 is what applies. We supply the machine. The licence is yours.",
    },
    {
      q: "Is this the same as a render farm?",
      a: "No. A render farm takes a finished scene, renders frames on machines you never see, and sends images back. Coreframe hands you the machine itself. You can move the camera, change a material, relight the scene and re-render in the same session. That back-and-forth is how people use D5, and it's why you'd pick a real-time renderer in the first place.",
    },
    {
      q: "How much VRAM does D5 Render need?",
      a: `VRAM is the ceiling on scene size in any GPU renderer: geometry, textures and lightmaps all have to fit on the card. A Coreframe workstation has ${ladder?.vram ?? NODE.vram} of VRAM${ladder && ladder.count > 1 ? " depending on the GPU you pick" : ""}. Many laptops and entry desktops sold for design work ship with 6 to 8 GB, which is what forces people to cut texture resolution or split a scene. We can't tell you how your particular scene will behave, so run it in a session and watch the VRAM meter yourself.`,
    },
    {
      q: "What happens to my D5 project files when the session ends?",
      a: "Every session starts from an identical clean machine, so anything installed during a session is gone when it ends. Your project files don't live on that machine. They sit on persistent storage that carries over, so a session you open on Friday picks up where Monday's stopped. The clean reset is how we make sure no trace of another customer's work, or yours, is left behind.",
    },
    {
      q: "Can I use D5 Render with Revit, SketchUp, Rhino or 3ds Max on the same machine?",
      a: "Yes. It's an ordinary Windows desktop, so the D5 plugins and the host applications sit side by side. Blender and Twinmotion are preinstalled alongside D5. Revit, SketchUp, Rhino, 3ds Max and similar licensed applications run on the machine but need your own licence, because those vendors require your own account even to download the installer.",
    },
    {
      q: "What internet speed do I need to use a Coreframe workstation?",
      a: `You're streaming a desktop, so a steady connection matters more than a fast one. ${BANDWIDTH_SENTENCE} Rendering happens on the workstation in India, and a finished 4K or 8K still is a file you download. It isn't streamed to you frame by frame.`,
    },
    ...(priceAnswer ? [{ q: "How much does it cost to render in D5 on Coreframe?", a: priceAnswer }] : []),
    ...(introFaq ? [introFaq] : []),
    ...(gpuFaq ? [gpuFaq] : []),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  // The questions, then what used to be two more sections as rows of the same
  // list. The FAQPage data above carries the questions only.
  const body = "text-[15px] leading-7 break-words text-ink-2";
  const d5Facts = SOFTWARE_FACTS["d5-render-cloud-workstation"];
  const measuredAny = hasMeasured(d5Facts);
  const rows: FaqItem[] = [
    ...faqs,
    {
      q: "What is the machine?",
      a: (
        <>
          <dl className="divide-y divide-rule overflow-hidden rounded-cf border border-rule bg-paper-2">
            {FIXED_SPECS.map(([k, v]) => (
              <div key={k} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:gap-6">
                <dt className="text-sm text-ink-2 sm:w-40 sm:shrink-0">{k}</dt>
                <dd className="text-sm break-words text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <ul className={`mt-3 list-disc space-y-0.5 pl-5 ${body}`}>
            <li>One GPU and one customer at a time: no shared card, no virtualised slice</li>
            <li>VRAM: {ladder ? `${ladder.vram} here` : "16 GB or more here"}; many design laptops have 6 to 8 GB</li>
            <li>VRAM decides whether a scene loads at full texture resolution</li>
            <li>We publish a render time only once we have measured it on this hardware</li>
          </ul>
        </>
      ),
    },
    {
      q: "How does a session work?",
      a: (
        <ol className={`list-decimal space-y-0.5 pl-5 ${body}`}>
          <li>Sign in and start a workstation. It comes up in about two minutes; provisioning is free, and billing starts when the stream does</li>
          <li>Your project files are already there, on persistent storage that survives between sessions</li>
          <li>Open D5, sign in with your own account, and work. Twinmotion, Blender and Unreal Engine are on the same desktop</li>
          <li>Render at full resolution on the workstation. The finished image is a file you download</li>
          <li>Close the session. Billing stops, the machine is wiped back to a clean image, and your files stay</li>
        </ol>
      ),
    },
  ];

  return (
    <div className="relative min-h-screen text-ink">
      <ViewContent name="D5 Render cloud workstation" category="workstation" />
      <JsonLd data={breadcrumbList([{ name: "D5 Render cloud workstation", path: "/d5-render-cloud-workstation" }])} />
      <JsonLd
        data={softwareServiceLd({
          slug: "d5-render-cloud-workstation",
          path: "/d5-render-cloud-workstation",
          name: "D5 Render on a GPU workstation, by the minute",
          description:
            "A Windows GPU workstation with D5 Render preinstalled, streamed to your laptop and billed per minute. Sign in with your own D5 account; project files persist.",
          card,
        })}
      />
      <BackgroundGlow />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="cf-section cf-pagehero px-5">
          <PageHeroBg image={GPU_HEROES["d5-render-cloud-workstation"]} />
        <div className="cf-wide">
          <div className="min-w-0 max-w-[620px]">
            <p className="cf-eyebrow mb-5">D5 Render · Cloud workstation</p>
            <h1 className="cf-display">
              Run D5 Render on a GPU workstation.
            </h1>
            {/* Price first and ONE big action on the first phone screen (11 Nov 2026). */}
            <SoftwareStartHero data={start} where="sw_d5" appName="D5 Render" />
            <p className="cf-lead mt-7">
            A full Windows desktop with a workstation-class GPU and D5 Render installed, streamed to your laptop and billed by the minute. Sign in with your own D5 account.
          </p>
            <PageByline path="/d5-render-cloud-workstation" className="mt-4 opacity-75" />
            {start.builder ? <ScrollCue tone="dark" className="mt-5" /> : null}
        </div>
        </div>
      </section>
      {/* 1 Dec 2026 (owner: about ten screens, "cut repeated sections hard").
          The page now follows the software template: the builder under the
          hero, the offers line, three customer quotes, the measured figures,
          and ONE list of questions that also holds the machine and the session
          steps. Gone, because another part of the page says each: the stream
          diagram panel, the quotes carousel band, "The problem D5 users
          actually have", "The revision that happens in the room", "What D5
          Render costs per hour here", the fit panel, "Test it with your own
          scene" and the second Start button. */}
      <div className="cf-band px-5 pt-[clamp(32px,4vw,56px)]">
        <SoftwarePickSection data={start} currency={currency} where="sw_d5" title="Pick a GPU for D5 Render." />
      </div>
      <div className="px-5">
        <div className="cf-page">
          <OfferLadder card={card} currency={currency} />
        </div>
      </div>
      <QuotesRow page="d5-render-cloud-workstation" />
      <main className="cf-gpu-page relative cf-band px-5">
        {/* Drawn only when at least one figure is measured (1 Dec 2026). */}
        {measuredAny ? <MeasuredFacts app="D5 Render" rows={d5Facts.measured} className="cf-page min-w-0" /> : null}

        <section className={`cf-page ${measuredAny ? "mt-[clamp(28px,3.6vw,48px)]" : ""}`} aria-labelledby="questions">
          <h2 id="questions" className="cf-section-title">Questions.</h2>
          <div className="mt-5 grid items-start gap-3 lg:grid-cols-2">
            <FaqList items={rows.slice(0, Math.ceil(rows.length / 2))} heading />
            <FaqList items={rows.slice(Math.ceil(rows.length / 2))} heading />
          </div>
          {measuredAny ? null : <MeasuredRunLine app="D5 Render" className="mt-4" />}
        </section>

        <nav className="cf-page mt-8 border-t border-rule pt-5" aria-label="Related guides">
          <p className="text-[12.5px] font-semibold tracking-[0.12em] text-ink-2 uppercase">Related guides</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {[
              ["/d5-render-vs-local-gpu", "Renting a workstation vs buying one"],
              ["/cloud-rendering-for-architects", "Cloud rendering for architecture studios"],
              ["/software/twinmotion-cloud-workstation", "Twinmotion cloud workstation"],
              ["/lumion-cloud-gpu", "Lumion on a GPU workstation"],
              ["/apps", "Everything preinstalled on a workstation"],
              ["/cloud-workstation-vs-render-farm", "Cloud workstation vs render farm"],
              ["/vram-for-architectural-rendering", "Is 8 GB of VRAM enough?"],
              ["/blog/d5-render-system-requirements-laptop", "D5 Render system requirements"],
              ["/how-to-use", "The full setup walkthrough"],
            ].map(([href, label]) => (
              <li key={href} className="min-w-0">
                <Link href={href} className="inline-flex min-h-[44px] items-center rounded-full border border-rule px-4 text-[14px] break-words text-ink hover:border-ink">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </main>
    </div>
  );
}
