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
import { hoursLabel, type IntroOffer, introBonusPhrase, introPrice, withArticle } from "@/lib/rate-card";
import { BANDWIDTH_SENTENCE } from "@/lib/streaming-terms";
import type { Currency } from "@/lib/money";
import { FaqList } from "@/components/ui/faq-list";
import { plainAnswer } from "@/lib/faq-text";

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
  /** Unused since 1 Dec 2026 (owner: the worldwide-price question is not required); kept for callers. */
  _worldwide?: QA | null,
): QA[] {
  const usdView = currency === "USD";
  const items: QA[] = [
    {
      q: "Is this a render farm?",
      a: "No. You get the whole machine, live.\n- Open D5, Lumion or Blender and work in the viewport\n- Change lighting and see it instantly\n- Only need unattended batch renders? A render farm is cheaper",
    },
    {
      q: "Is it a Linux GPU server over SSH?",
      a: "No. A Windows desktop, streamed to your laptop.\n- D5 Render, Blender, Twinmotion, Unreal Engine installed\n- Lumion and Enscape on your own licence\n- Need Linux, root or SSH? An AI GPU cloud suits you better",
    },
    {
      q: "What internet speed do I need?",
      a: `${BANDWIDTH_SENTENCE}\n- Stable latency matters as much as speed\n- Best test: try it on the connection you'll really use`,
    },
    {
      q: "Where do my files live, and who can see them?",
      a: `On your own drive, in India.\n- ${storage.paidGb} GB included\n- Kept until 30 days after your last top-up\n- The workstation itself is wiped after every session`,
    },
    {
      q: "Where is my data hosted?",
      a: "In India.\n- Tier III data centre in India\n- One customer per GPU at a time\n- Encrypted private stream",
    },
    {
      q: "Do I need to install anything?",
      a: "One small app: Coreframe Connect, for Windows or Mac.\n- Download it after sign-up\n- Sign in, pick a GPU, launch",
    },
    {
      q: "How am I charged?",
      a: `${adhocRate ? `From ${adhocRate}/hr, billed per minute.` : "Billed per minute of use."}\n- ${usdView ? "No GST (export of services)" : "GST included"}\n- Paid from your prepaid wallet\n- No subscription, nothing charged automatically`,
    },
    {
      q: "Do I need Aadhaar or ID documents?",
      a: "No.\n- Email, a WhatsApp code to your mobile, and a payment\n- Any country code works",
    },
    {
      q: "Can my whole team use one account?",
      a: `Yes, as an organisation.\n- Invite people with a join code\n- Everyone gets their own login\n- One ${usdView ? "invoice in US dollars" : "GST invoice"} for the team`,
    },
  ];

  if (intro) {
    const bonus = introBonusPhrase(intro);
    const points = [
      `${introPrice(intro)} buys ${hoursLabel(intro.hours)}${intro.gpuName ? ` on ${withArticle(intro.gpuName)}` : ""}`,
      bonus ? `Works as ${bonus}` : null,
      intro.validityDays ? `Use within ${intro.validityDays} days` : null,
      "One per customer",
    ].filter(Boolean);
    items.splice(1, 0, {
      q: "Is there an offer for new customers?",
      a: `Yes, on your first top-up.\n${points.map((p) => `- ${p}`).join("\n")}`,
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
              acceptedAnswer: { "@type": "Answer", text: plainAnswer(f.a) },
            })),
          }),
        }}
      />
    </section>
  );
}
