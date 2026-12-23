import { starterOfferFor } from "@/lib/starter-offer";
import type { Currency } from "@/lib/money";
import { StreamDiagram } from "@/components/visuals/diagrams";
import { ViewContent } from "@/components/analytics/view-content";
import { PageHeroBg } from "@/components/page-hero-bg";
import { GpuCineBand } from "@/components/gpu-cine-band";
import { GPU_HEROES } from "@/lib/gpu-heroes";
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbList, softwareServiceLd } from "@/lib/seo";
import { BackgroundGlow } from "@/components/home/background-glow";
import { PricingCards } from "@/components/pricing/pricing-cards";
import { getRateCard, ladderPhrase, ladderRanges, pricingFaqAnswer, taxSentence } from "@/lib/rate-card";
import { softwareStart } from "@/lib/software-start";
import { SoftwareFitPanel, SoftwarePickSection, SoftwareStartEnd, SoftwareStartHero } from "@/components/software/software-start";
import { storageTerms } from "@/lib/storage-terms";
import { NODE, replacementCost } from "@/lib/node-spec";
import Link from "next/link";
import { LastUpdated, SpecTable } from "@/components/gpu/spec-table";
import { FaqList } from "@/components/ui/faq-list";

export function enscapeMetadata(currency: Currency): Metadata {
  const usdView = currency === "USD";
  return {
  title: "Enscape Workstation in the Cloud, by the Minute",
  description:
    `An Enscape workstation in the cloud: Enscape with Revit, SketchUp or Rhino on one desktop with a dedicated RTX GPU, streamed to your laptop. Billed per minute, ${usdView ? "in US dollars, no GST" : "GST included"}. Your own licence.`,
  keywords: [
    "Enscape cloud GPU India",
    "Enscape cloud rendering India",
    "Enscape cloud workstation",
    "cloud GPU for Enscape",
    "Enscape RTX cloud India",
    "Enscape Revit cloud GPU",
    "Enscape SketchUp cloud",
    "Enscape workstation",
  ],
  alternates: { canonical: "/enscape-cloud-gpu" },
  };
}

/**
 * Hardware comes from lib/node-spec and nowhere else. The hand-typed array
 * this replaced sold remote-desktop access as a feature, which is wrong twice
 * over: the machine is reached through the Coreframe Cloud Connect app, and remote
 * desktop is the thing the homepage positions against.
 */
/** The GPU, VRAM, CPU and RAM rows come from the live rate card's ladder
 *  (ladderSpecRows; owner, 21 Oct 2026); the rest are fixed facts of every node. */
const FIXED_SPECS: [string, string][] = [
  ["Disk", NODE.disk],
  ["OS", NODE.osShort],
  ["Access", `Coreframe Cloud Connect app, streamed at ${NODE.stream}`],
  ["Display driver", "WDDM, which Enscape requires"],
  ["Host apps", "Revit, SketchUp, Rhino, Archicad"],
  ["Location", NODE.locationShort],
];

/** VRAM is the number to compare (13 Oct audit: as a real table, not prose). */
const vramCompare = (vram: string): [string, string][] => [
  ["Coreframe workstations", vram],
  ["Many laptops and entry desktops sold for design work", "6 to 8 GB"],
];

export default async function EnscapeView({ currency }: { currency: Currency }) {
  const card = await getRateCard();
  const storage = storageTerms(card);
  const priceAnswer = pricingFaqAnswer(card, currency);
  const machineCost = replacementCost(currency);
  const ladder = ladderRanges(card);
  const vram = ladder?.vram ?? NODE.vram;

  // Price first, one action, account at Start (owner, 10-11 Nov 2026).
  const start = softwareStart("enscape-cloud-gpu", card, currency);
  const gpuFaq =
    start.fit && start.rec
      ? {
          q: `What GPU do I need for ${start.fit.app}?`,
          a: `For ${start.fit.app} we recommend the ${start.rec.name} with ${start.rec.vram} GB of VRAM. ${start.fit.gpu.why} Every card on the price list runs it; you pick the card when you start.`,
        }
      : null;
  const faqs: { q: string; a: string }[] = [
    {
      q: "Does Enscape work on a cloud GPU?",
      a: `Yes, on a card with a WDDM display driver and RT cores. A Coreframe workstation is a Windows machine (${NODE.os}) with a dedicated NVIDIA RTX GPU and the full WDDM driver, so Enscape installs, finds the RT cores and ray-traces the way it does on a desktop machine. You reach it through the Coreframe Cloud Connect app, streamed at ${NODE.stream}.`,
    },
    {
      q: "Can I use Enscape with Revit or SketchUp on a cloud workstation?",
      a: "Yes. Enscape is a plugin, so install its host application first (Revit, SketchUp, Rhino or Archicad), then Enscape on top, and work the way you would locally. Both sign in with your own accounts.",
    },
    {
      q: "What is in the workstation?",
      a: `${ladderPhrase(card) ? `${ladderPhrase(card)!.charAt(0).toUpperCase()}${ladderPhrase(card)!.slice(1)}` : "A dedicated NVIDIA RTX GPU"}, with ${NODE.disk}, running ${NODE.os} in ${NODE.location}. The GPUs on offer and their prices are on the pricing page. One customer per node. Nobody shares the card, and it isn't sliced into a virtual GPU.`,
    },
    {
      q: "What workstation does Enscape need?",
      a: "Chaos publishes Enscape's requirements as a graphics card with at least 4 GB of VRAM and Vulkan 1.2 support, 8 GB recommended and 12 GB for VR, on Windows 10 or later. Complex scenes want as much video memory as possible. Our Enscape system requirements guide has the full list and how to check your own laptop.",
    },
    {
      q: "Do I need my own Enscape licence?",
      a: "Yes, Enscape is bring your own licence. Sign in to your Enscape account on the workstation to activate your named-user or floating seat. Coreframe only charges for GPU-hours.",
    },
    ...(priceAnswer
      ? [{ q: currency === "USD" ? "How much does an Enscape cloud workstation cost?" : "How much does an Enscape cloud workstation cost in India?", a: priceAnswer }]
      : []),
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

  return (
    <div className="relative min-h-screen text-ink">
      <ViewContent name="Enscape cloud GPU workstation" category="workstation" />
      <JsonLd data={breadcrumbList([{ name: "Enscape cloud GPU workstation", path: "/enscape-cloud-gpu" }])} />
      {/* What is for sale on the page (11 Nov 2026; the /software pages and D5 already had it). */}
      <JsonLd
        data={softwareServiceLd({
          slug: "enscape-cloud-gpu",
          path: "/enscape-cloud-gpu",
          name: "Enscape on a GPU workstation, by the minute",
          description: "A Windows GPU workstation for Enscape, streamed to your laptop and billed per minute. Bring your own Enscape licence; project files persist.",
          card,
        })}
      />
      <BackgroundGlow />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className="cf-gpu-page relative">
        <section className="cf-section px-5 cf-pagehero">
          <PageHeroBg image={GPU_HEROES["enscape-cloud-gpu"]} />
          <div className="cf-wide">
          <div className="min-w-0 max-w-[620px]">
            <p className="cf-eyebrow mb-5">Enscape · Cloud workstation</p>
            <h1 className="cf-display">
              Run Enscape on a GPU workstation.
              <br className="hidden md:block" /> Ray tracing included.
            </h1>
            {/* Price first and ONE big action on the first phone screen (11 Nov 2026). */}
            <SoftwareStartHero data={start} where="sw_enscape" appName={start.fit?.app} />
            <p className="cf-lead mt-7">
            An Enscape workstation in the cloud. Enscape needs VRAM your modelling laptop doesn&rsquo;t have. Run it on a workstation-class RTX GPU and walk the client through the building.
          </p>
            <p className="cf-section-copy mt-5">
              You reach it through the Coreframe Cloud Connect app, streamed at{" "}
              {NODE.stream}. The viewport moves when you move the mouse, which is
              what you want from a real-time renderer.
            </p>

            <LastUpdated date="14 December 2026" path="/enscape-cloud-gpu" className="mt-6" />
          </div>
        </div>
        </section>
      <section className="cf-section px-5 pb-0">
        <div className="cf-wide grid items-center gap-8 cf-cine cf-cine--panel p-6 sm:p-10 lg:grid-cols-[0.8fr_1.2fr]">
          <h2 className="cf-section-title">Enscape runs here. You see it there.</h2>
          <div className="min-w-0"><StreamDiagram /></div>
        </div>
      </section>

        {/* Cinema band (owner, 16 Oct 2026): the hero's look carried down the page. */}
        <GpuCineBand className="mb-16 sm:mb-20" page="enscape-cloud-gpu">
          <div className="cf-wide">
            <h2 className="cf-section-title">Why this card for Enscape.</h2>
            <div className="mt-9 grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3">
              {[
                {
                  title: "Real RT cores",
                  body: "Enscape's ray-traced reflections, shadows and global illumination run on the GPU's dedicated RT cores, the same silicon a local RTX machine uses.",
                },
                {
                  title: "Your host app, same desktop",
                  body: "Install Revit, SketchUp, Rhino or Archicad on the same workstation. Enscape plugs into it the same way it does locally. It's an ordinary Windows desktop.",
                },
                {
                  title: "No machine to buy",
                  body: `A workstation that renders comfortably costs about ${machineCost}${currency === "USD" ? "" : " in India"}. You buy it once, and then it sits idle for the three weeks after the presentation you bought it for. Rent one and it's there when the deadline is.`,
                },
              ].map((c) => (
                <div key={c.title} className="cf-card">
                  <p className="cf-card-label">{c.title}</p>
                  <p className="cf-section-copy">{c.body}</p>
                </div>
              ))}
            </div>
          </div>
        </GpuCineBand>

        {/* Preinstalled vs your own licence, the recommended card, and the price-first
            picker in place of the plain ladder (11 Nov 2026). */}
        <section className="cf-section px-5 pt-0">
          <SoftwareFitPanel data={start} />
          <SoftwarePickSection data={start} currency={currency} where="sw_enscape" starter={starterOfferFor(card?.starter_offer, currency)} title={`Pick a GPU for ${start.fit?.app ?? "it"}.`} className="mt-14" />
        </section>

        <section className="cf-section px-5 pt-0">
          <div className="cf-wide">
            <h2 className="cf-section-title">The Enscape workstation.</h2>
            <SpecTable rows={FIXED_SPECS} caption="The Enscape workstation: hardware and access" />
            <SpecTable rows={vramCompare(vram)} caption="VRAM compared" showCaption />
            <ul className="cf-section-copy mt-5 list-disc space-y-1.5 pl-5">
              <li>Each node has one GPU and one customer at a time.</li>
              <li>The number to compare is VRAM: {vram}, against the 6 to 8 GB in most laptops sold for design work.</li>
              <li>VRAM decides whether a scene loads at full texture resolution or has to be cut down.</li>
              <li>
                Compare it with{" "}
                <Link href="/blog/enscape-system-requirements" className="text-blue underline underline-offset-2">
                  Enscape&rsquo;s system requirements
                </Link>
                , or estimate a job with the{" "}
                <Link href="/tools/render-time" className="text-blue underline underline-offset-2">render time calculator</Link>.
              </li>
            </ul>
          </div>
        </section>

        <section className="cf-section px-5 pt-0">
          <div className="cf-wide">
            <h2 className="cf-section-title">What it costs.</h2>
            <PricingCards
              card={card}
              currency={currency}
              adhocNote={`${storage.paidGb} GB of persistent storage included, kept until 30 days after your last paid top-up. Session scratch is cleared when the session ends.`}
            />
            <div className="cf-note mt-8">
              <ul className="cf-section-copy list-disc space-y-1.5 pl-5">
                <li><span className="font-semibold text-ink"> The Enscape licence is yours to bring. </span>{" "} Sign in to your Enscape account on the workstation to activate your seat.</li>
                <li>Named-user and floating both work.</li>
                <li>{taxSentence(currency)}</li>
              </ul>
            </div>
            <p className="mt-5 text-[15px] leading-6 text-ink-2">
              Studio of 3 or more?{" "}
              <Link href="/enterprise" className="text-ink underline underline-offset-4">
                Team plans
              </Link>{" "}
              share one pool of hours and one {currency === "USD" ? "invoice" : "GST invoice"}.
            </p>
          </div>
        </section>

        <section className="cf-section px-5 pt-0">
          <div className="cf-col">
            <h2 className="cf-section-title">Questions.</h2>
            <FaqList items={faqs} openFirst heading className="mt-6" />
          </div>
        </section>

        <section className="cf-section px-5 pt-0">
          <SoftwareStartEnd data={start} where="sw_enscape" />
        </section>

        <section className="cf-section px-5 pt-0">
          <div className="cf-col">
            <div className="cf-rule" />
            <ul className="mt-8 space-y-1">
              {[
                ["/", "Home"],
                ["/blog/enscape-system-requirements", "Enscape system requirements 2026"],
                ["/d5-render-cloud-workstation", "D5 Render on a GPU workstation"],
                ["/lumion-cloud-gpu", "Lumion on a GPU workstation"],
                ["/software/revit-cloud-workstation", "Revit on a cloud workstation"],
                ["/vram-for-architectural-rendering", "Is 8 GB of VRAM enough?"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="inline-flex min-h-[44px] items-center text-blue hover:underline"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}
