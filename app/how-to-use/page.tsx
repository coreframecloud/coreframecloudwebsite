import { FileSyncDiagram } from "@/components/visuals/diagrams";
import { PointerText } from "@/components/ui/pointer-text";
import { PageByline } from "@/components/seo/page-byline";
import { OwnImage } from "@/components/visuals/media";
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbList } from "@/lib/seo";
import Link from "next/link";
import { Fold } from "@/components/visuals/fold";
import { NODE } from "@/lib/node-spec";
import { BANDWIDTH_SENTENCE } from "@/lib/streaming-terms";
import { FaqList } from "@/components/ui/faq-list";
import { ExplainerVideo, ExplainerVideoButton } from "@/components/video/explainer-video";

export const metadata: Metadata = {
  title: "How to use Coreframe Cloud, step by step",
  description:
    "Sign up with email and mobile, add credit, install Coreframe Cloud Connect and launch a Windows RTX workstation. Files stay on persistent storage. Billed per minute.",
  alternates: { canonical: "/how-to-use" },
};

/**
 * The page a new customer reads before their first session, and the page an AI
 * answer engine quotes when someone asks how this works.
 *
 * Written question-first: each H2 is a question a real person types, so an
 * assistant retrieving this file finds an answer already shaped like an answer.
 * Everything it claims must stay true of the product — this is the page people
 * will hold us to.
 *
 * STEPS and FAQS feed both the visible page and the HowTo / FAQPage JSON-LD, so
 * the structured data cannot drift from the copy. Edit the array, not the
 * markup.
 */

const STEPS = [
  {
    title: "1. Create an account.",
    body: "Sign up with your email address. Choose Individual if you're a freelancer or working on your own projects, or Business if you're GST-registered and need invoices in the company's name. A business account also asks for your registered name and GSTIN, which then appear on every tax invoice.",
  },
  {
    title: "2. Confirm your mobile number.",
    body: "We send a one-time code to your mobile on WhatsApp. Indian regulations (CERT-In) require a verified contact number for anyone renting compute, so this comes before a workstation can start. Any country code works, and there are no ID documents to upload.",
  },
  {
    title: "3. Add credit.",
    body: "Top up your wallet from the website or the app by card, UPI or netbanking. International cards work too. New customers get an intro offer on their first top-up, and the current terms are on the Pricing page. Pay-as-you-go has no setup fee and no monthly minimum. Business accounts can be invoiced monthly instead of prepaying.",
  },
  {
    title: "4. Install Coreframe Cloud Connect.",
    body: "Connect is the desktop app for Windows and Mac. It handles the private network link and the stream, so there's nothing else to set up. Download it from your account, install it and sign in. The Windows installer and the Mac app are signed by Coreframe Compute Labs Private Limited, so Windows and macOS show our name as the publisher; on a Mac, open the .dmg and drag Coreframe Cloud Connect to Applications.",
  },
  {
    title: "5. Press Connect.",
    body: `Pick your machine and press Connect. A workstation is prepared for you and the desktop appears in about two minutes, streamed at ${NODE.stream}. Billing starts when you connect. If you don't connect within 10 minutes of your workstation being ready, it shuts down and those 10 minutes are charged. If a connection fails on our side, nothing is charged.`,
  },
  {
    title: "6. Work, then end the session.",
    body: "You get a full Windows desktop with Blender, D5 Render, Twinmotion and Unreal Engine already installed. Your storage is mapped as drive N:, labelled Coreframe Datalake. Save project files there and nowhere else. When you're done, end the session from Connect. Billing stops right then, and everything on N: stays where you left it. You can also close the stream, or switch off your own computer, and leave your work running. The session keeps running, and billing continues, until you end it in Connect or your wallet runs out.",
  },
];

const FAQS = [
  {
    q: "What is Coreframe?",
    a: `Coreframe rents Windows GPU workstations by the minute, hosted in India. You stream a real Windows desktop, with Blender, D5 Render, Twinmotion and Unreal Engine already installed, to the laptop you already own through the Coreframe Cloud Connect app (no browser, no terminal) and use it like a workstation under your desk, for D5 Render, Lumion, Enscape, Revit, 3ds Max, Blender, CFD work or anything else that needs a GPU. You drive the machine yourself. There's no job queue, because it isn't a render farm, and it isn't a Linux GPU server you reach over SSH: if you need root, SSH or Linux, a GPU cloud built for AI is the better fit.`,
  },
  {
    q: "How is Coreframe billed?",
    a: "Per minute. Billing starts when you connect and stops when you end the session. If you close the stream and leave work running, on the GPU or the CPU, the session keeps running and is billed until you end it in Connect or your wallet runs out. If it sits idle for 2 hours (no stream and almost no GPU or CPU use), we end it for you, with an email 15 minutes before. So remember to end it when you're done. Preparing the workstation and uploads are free. If you don't connect within 10 minutes of your workstation being ready, it shuts down and those 10 minutes are charged. If a connection fails on our side, nothing is charged. Prices include GST, and you get a tax invoice for every payment.",
  },
  {
    q: "Do I need my own software licences?",
    a: "For commercial applications, yes. Lumion, Enscape, V-Ray, Revit, AutoCAD, 3ds Max and the like are licensed to you, not the machine, so you install them from your own account and sign in with your own subscription. Each session starts from a clean machine, so software you install is removed when it ends, unless you choose a persistent workstation (available on selected GPUs), which keeps your own Windows disk between sessions. Already installed: D5 Render (you sign in with your own D5 account), Blender, Twinmotion and Unreal Engine.",
  },
  {
    q: "Can I install my own software on the workstation?",
    a: "Yes. Install it the way you would on a new PC, from your own vendor account where the software needs one, and sign in with your own licence. Each session starts from a clean machine, so software you install is removed when it ends, unless you choose a persistent workstation (available on selected GPUs), which keeps your own Windows disk between sessions. The reset is how we promise the machine is clean before the next customer.",
  },
  {
    q: "Where exactly do I save my files?",
    a: "On drive N:, labelled Coreframe Datalake. It's mapped for you before the desktop appears, and it's the only place that survives the session. The Desktop, Documents, Downloads and the whole C: drive are wiped when you finish, along with anything you installed. If your project uses linked assets (D5 Render, Twinmotion and 3ds Max all do), keep the whole project folder on N:, not just the scene file. Otherwise the links break as soon as the textures point somewhere that no longer exists. The easiest habit is to Save As to N: right at the start, so every later save lands in the right place.",
  },
  {
    q: "Why is the workstation wiped between sessions?",
    a: "So every customer starts from an identical, clean machine and nothing from anyone else's work can reach them. If your projects are under NDA, that's what you want. The previous session can't leave files, credentials or browser history behind for you to find, and yours can't leave anything for the next person.",
  },
  {
    q: "What internet speed do I need?",
    a: `${BANDWIDTH_SENTENCE} A steady connection matters more than raw bandwidth. Streaming is more sensitive to latency and jitter than to throughput, so a wired connection or 5 GHz Wi-Fi beats a quicker link that drops packets.`,
  },
  {
    q: "Can my whole studio use one account?",
    a: "No. Each person needs their own account, because the sign-in and contact record are per person. A business account holds the whole team under one organisation, with a shared wallet and a shared drive, so you get one bill and one place to manage seats while everyone signs in as themselves.",
  },
  {
    q: "Where are the machines located?",
    a: "In India, and only in India. The workstations are hosted in a Tier II data centre in India, and your project files are stored in India too. That keeps latency low for Indian users, and it means your data and your invoices stay within Indian jurisdiction.",
  },
  {
    q: "How do I get my files onto the workstation?",
    a: "Upload them to your Coreframe storage from the app or the website before the session, and they'll be on the mapped drive when the desktop appears. You can also download straight into the session from cloud storage you already use.",
  },
];

export default function HowToUsePage() {
  const howTo = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to use Coreframe GPU workstations",
    description:
      "Sign up with email and mobile, add credit, install Coreframe Cloud Connect and launch a Windows RTX GPU workstation for 3D rendering, billed per minute.",
    step: STEPS.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.title.replace(/^\d+\.\s*/, "").replace(/\.$/, ""),
      text: s.body,
    })),
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
    <section className="cf-section cf-pagehero px-5">
      <div className="cf-wide grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
          <div className="min-w-0">
            <div className="cf-eyebrow">How to use Coreframe</div>
            <h1 className="cf-display mt-3">From sign-up to your first render.</h1>
            <p className="cf-lead mt-5">
            Rent a Windows GPU workstation by the minute and stream it to the computer you own. Here&apos;s the whole thing, start to finish.
          </p>
            <PageByline path="/how-to-use" className="mt-4 opacity-75" />
      </div>
          {/* Connect 1.3.1's catalogue (owner screenshot, 22 Oct 2026): the
              GPU ladder with VRAM and the live per-hour price on every card.
              The previous image was the 0.3 app with one GPU at a rate that
              is no longer charged. */}
          {/* 15 Nov 2026: the catalogue capture showed retired cards (A5000, 6000 Ada); this frame
              names no GPU until a fresh capture of the two-card catalogue replaces it. */}
          <OwnImage src="/home/connect-1312-03-starting.webp" alt="Coreframe Cloud Connect starting a workstation, each step ticking off: reserving, starting the machine, setting up Windows" width={2048} height={1152} caption="Pick your GPU, press Launch, and your workstation starts." sizes="(max-width: 1024px) 100vw, 480px" />
        </div>
    </section>
      <section className="cf-section px-5 pb-0">
        <div className="cf-wide grid items-center gap-8 rounded-[28px] bg-tint-blue p-6 sm:p-10 lg:grid-cols-[0.8fr_1.2fr]">
          <h2 className="cf-section-title">Upload once. It waits on your drive.</h2>
          <div className="min-w-0"><FileSyncDiagram /></div>
        </div>
      </section>
    <main className="cf-section px-5">
      <JsonLd data={breadcrumbList([{ name: "How to use Coreframe", path: "/how-to-use" }])} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howTo) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <div className="cf-col">
        <section className="mt-14">
          <h2 className="cf-section-title">Six steps.</h2>
          {/* 24 Dec 2026 (owner): Bala's first-session walkthrough leads; the
              older 1-minute setup + quick answers reel stays as a button. No
              price in either, so one copy serves all. */}
          <ExplainerVideo video="first" where="how_to_use" className="mt-8" widthClass="max-w-[440px]" fitPhone />
          <ExplainerVideoButton video="faq" where="how_to_use_faq" label="Setup in 6 steps + quick answers" className="mx-auto mt-4 max-w-[26rem]" />
          <ol className="mt-8 grid max-w-none gap-6 lg:grid-cols-2">
            {STEPS.map((step) => (
              <li key={step.title} className="cf-card">
                <h3 className="text-[17px] leading-6 font-semibold text-ink">{step.title}</h3>
                <PointerText text={step.body} className="cf-section-copy mt-3" />
              </li>
            ))}
          </ol>
        </section>

        {/* Public on purpose: a link support can paste into a WhatsApp reply. */}
        {/* Pointers, not paragraphs (owner, 1 Dec 2026); the same statements. */}
        <Fold title="Installing on Windows.">
          <ul className="cf-section-copy mt-3 list-disc space-y-1.5 pl-5">
            <li>Connect is code-signed by Coreframe Compute Labs Private Limited.</li>
            <li>
              When Windows asks whether to let the installer make changes, the publisher shows as our
              company name. Click <strong className="text-ink">Yes</strong>.
            </li>
            <li>
              To check the signature yourself: right-click the downloaded file, choose{" "}
              <strong className="text-ink">Properties</strong>, then open the{" "}
              <strong className="text-ink">Digital Signatures</strong> tab. It should list Coreframe
              Compute Labs Private Limited.
            </li>
            <li>If it lists anyone else, or has no such tab, don&apos;t run it and message us instead.</li>
            <li>
              On first connect, Windows asks to allow Connect&apos;s private network link and firewall
              access. Click Yes. You only see these once.
            </li>
          </ul>
        </Fold>

        <Fold title="Read this before your first session.">
          <ul className="cf-section-copy mt-3 list-disc space-y-1.5 pl-5">
            <li>The workstation resets between sessions.</li>
            <li>
              Software you install, and anything left on the Desktop, in Documents or on C:, is wiped
              when you finish, unless you choose a persistent workstation (available on selected
              GPUs), which keeps your own Windows disk.
            </li>
            <li>
              Only drive <span className="font-mono font-semibold text-ink">N:</span>, labelled
              Coreframe Datalake, survives. Save your work there and you won&apos;t lose any of it.
            </li>
            <li>That reset is why every session starts on a clean, identical machine.</li>
            <li>
              Nothing is left over from the customer before you, and nothing of yours is left for the
              customer after.
            </li>
          </ul>
        </Fold>

        <section className="mt-14">
          <h2 className="cf-section-title">Common questions.</h2>
          <FaqList items={FAQS} openFirst heading className="mt-6" />
        </section>

        <div className="mt-14 flex flex-wrap gap-4">
          <Link href="/apps" className="cf-btn-secondary min-h-[44px]">
            What is preinstalled
          </Link>
          <Link href="/pricing" className="cf-btn-secondary min-h-[44px]">
            Pricing
          </Link>
          <Link href="/contact" className="cf-btn-secondary min-h-[44px]">
            Talk to us
          </Link>
        </div>
      </div>
    </main>
    </>
  );
}
