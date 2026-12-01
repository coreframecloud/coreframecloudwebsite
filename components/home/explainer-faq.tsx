/**
 * FAQ, and the only FAQPage JSON-LD on the site.
 *
 * DUPLICATION CHECK BEFORE ADDING THIS: app/layout.tsx already emits an
 * Organization/LocalBusiness node and a Service node with its Offers. It does
 * NOT emit FAQPage, and the previous FaqSection emitted no structured data at
 * all — so this adds a new type rather than a competing copy. Do not add a
 * second Organization or a Product node here; two Organization nodes on one
 * page is a structured-data conflict and answer engines score it down.
 *
 * The first question is the important one. Customer feedback was that people did
 * not understand the concept, and the commonest wrong model is "it's a render
 * farm". If someone holds that belief, every other answer on this page is read
 * wrongly, so it is answered first and answered against our own interest — a
 * render farm genuinely is cheaper for unattended batch work, and saying so is
 * what makes the rest credible.
 */

import type { StorageTerms } from "@/lib/storage-terms";
import { hoursLabel, type IntroOffer, introBonusPhrase, introMoreGpusNote, introPrice, withArticle } from "@/lib/rate-card";
import { BANDWIDTH_SENTENCE } from "@/lib/streaming-terms";
import type { Currency } from "@/lib/money";
import { FaqList } from "@/components/ui/faq-list";

type QA = { q: string; a: string };

/**
 * The USD view (a visitor outside India, see proxy.ts) changes only the three
 * answers that are about money: dollar prices carry no GST, accounts billed
 * outside India pay in US dollars, and a team billed in dollars gets a dollar
 * invoice (everything is global, owner 15 Oct 2026).
 */
export function buildFaq(
  storage: StorageTerms,
  intro: IntroOffer | null,
  adhocRate?: string,
  currency: Currency = "INR",
  /** "Are prices the same worldwide?" (lib/rate-card.ts worldwidePriceFaq), after the outside-India answer. */
  worldwide?: QA | null,
): QA[] {
  const usdView = currency === "USD";
  const items: QA[] = [
    {
      q: "Is this a render farm?",
      a: "No. A render farm takes your finished file and sends back images. Coreframe gives you the whole machine: you open D5 or Lumion, move around the viewport, change the lighting and see it live. If all you need is unattended batch rendering, a render farm really is cheaper, and we'll tell you so.",
    },
    {
      q: "Is it a Linux GPU server I connect to over SSH?",
      a: "No. Each workstation is a Windows desktop with the applications installed (D5 Render, Blender, Twinmotion, Unreal Engine; Lumion and Enscape on your own licence), streamed to your own laptop through the Coreframe Connect app, with no browser and no terminal. If you need a Linux box, root access or SSH for training or batch jobs, Coreframe isn't the right tool and a GPU cloud built for AI will serve you better.",
    },
    {
      q: "What internet speed do I need?",
      a: `${BANDWIDTH_SENTENCE} Stable latency matters as much as speed. On a weaker connection it gets frustrating, and we'd rather tell you now than take your money. The real test is trying it on the connection you'd actually use.`,
    },
    {
      q: "Where do my files live, and who can see them?",
      a: `On Coreframe storage in India, tied to your account, with ${storage.paidGb} GB included. All customer data stays in India: the workstations are hosted in a Tier III data centre in India and project files are stored in India; nothing is stored or processed outside the country. After every session the workstation is wiped and restored to a clean image, so nothing you worked on is left for the next person. That's also why software you install yourself only lasts for that session.`,
    },
    {
      q: "Where is my data, and how is it hosted?",
      a: "In India. Coreframe's GPU workstations are hosted in a Tier III data centre in India, and all infrastructure and customer data stay in India. Each GPU belongs to one customer at a time, the desktop is streamed over an encrypted private network, and the workstation is wiped after every session. The security and data page has the details.",
    },
    {
      q: "Do I need to install anything?",
      a: "One small app for Windows or Mac, Coreframe Connect. You download it after signing up, sign in with the same email, and launch a workstation from inside it.",
    },
    {
      q: "How am I charged?",
      a: usdView
        ? `${adhocRate ? `${adhocRate} per hour, billed per minute, with no GST: work billed outside India is an export of services.` : "You're billed per minute of actual use, and accounts billed outside India pay no GST (export of services)."} You pay for the minutes the machine is actually running instead of rounding up to whole hours. Nothing is charged automatically: you add money to your wallet and sessions draw from it, with no subscription running in the background.`
        : adhocRate
        ? `${adhocRate} per hour with GST included, billed per minute. You pay for the minutes the machine is actually running instead of rounding up to whole hours. Nothing is charged automatically: you add money to your wallet and sessions draw from it, with no subscription running in the background.`
        : "You're billed per minute of actual use, and GST is included in the published rate. Nothing is charged automatically: you add money to your wallet and sessions draw from it, with no subscription running in the background.",
    },
    {
      q: "Do I need Aadhaar, a passport or any ID documents?",
      a: "No. You sign up with your email, a one-time code sent to your mobile on WhatsApp, and a payment. Indian regulations (CERT-In) require us to keep a verified contact number for anyone renting compute, which is what the mobile code is for. Any country code works.",
    },
    {
      q: "Can I pay from outside India?",
      a: usdView
        ? "Yes. Your account's currency is set from your billing country when you sign up: accounts billed outside India pay in US dollars by international card through Razorpay, with no GST (export of services). Every top-up comes with an invoice in US dollars."
        : "Yes. The same workstations serve customers worldwide. An account's currency is set from its billing country at sign-up: accounts billed in India pay in rupees with GST included (UPI, netbanking or cards), and accounts billed outside India pay in US dollars with no GST, by international card. Visitors outside India see this site's prices in US dollars. Every top-up comes with an invoice.",
    },
    {
      q: "Can my whole team use one account?",
      a: usdView
        ? "Yes. You create an organisation and invite people to it with a join code. Everyone gets their own login and their own sessions, billed to the organisation in US dollars, with one invoice and no GST."
        : "You create an organisation and invite people to it with a join code. Everyone gets their own login and their own sessions, billed to the organisation, with one GST invoice.",
    },
  ];

  if (worldwide) {
    const at = items.findIndex((i) => i.q === "Can I pay from outside India?");
    items.splice(at + 1, 0, worldwide);
  }

  if (intro) {
    items.splice(1, 0, {
      q: "Is there an offer for new customers?",
      a: `Yes. Your first top-up of ${introPrice(intro)}${intro.currency === "USD" ? " (no GST)" : ""} buys ${hoursLabel(intro.hours)}${intro.gpuName ? ` on ${withArticle(intro.gpuName)}` : ""}${introMoreGpusNote(intro)}${intro.validityDays ? `, to use within ${intro.validityDays} days` : ""}. ${introBonusPhrase(intro) ? `It works as ${introBonusPhrase(intro)}, so a larger first top-up gets more. ` : ""}It's one per customer. You get the same workstation every paying customer uses, billed per minute, so you can open your own project and judge it for yourself. How much rendering that covers depends entirely on your scene, so we won't guess at a number.`,
    });
  }

  return items;
}

export function ExplainerFaq({
  storage,
  intro,
  adhocRate,
  currency = "INR",
  worldwide,
  columns = false,
}: {
  storage: StorageTerms;
  intro: IntroOffer | null;
  adhocRate?: string;
  currency?: Currency;
  worldwide?: QA | null;
  /** Two lists side by side from lg, at the page width (the pay pages, 1 Dec 2026):
   *  the same questions and the same JSON-LD in half the height. */
  columns?: boolean;
}) {
  const faq = buildFaq(storage, intro, adhocRate, currency, worldwide);
  const half = Math.ceil(faq.length / 2);

  return (
    <section id="faq" className={columns ? "cf-band scroll-mt-24 px-5" : "cf-wide scroll-mt-24 px-5 py-20"} data-cf-section="faq">
      <div className={columns ? "cf-page" : undefined}>
      <p className={columns ? "text-[12.5px] font-semibold tracking-[0.12em] text-ink-2 uppercase" : "cf-eyebrow"}>Questions people actually ask</p>
      <h2 className={`cf-section-title ${columns ? "mt-2" : "mt-4"}`}>Straight answers.</h2>

      {columns ? (
        <div className="mt-5 grid items-start gap-3 lg:grid-cols-2">
          <FaqList items={faq.slice(0, half)} />
          <FaqList items={faq.slice(half)} />
        </div>
      ) : (
        <FaqList items={faq} openFirst className="mt-9" />
      )}
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "@id": "https://www.coreframecloud.com/#faq",
            mainEntity: faq.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }),
        }}
      />
    </section>
  );
}
