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
import { formatMoney } from "@/lib/money";
import type { ProjectPackOffer } from "@/lib/project-pack";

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
  pack: ProjectPackOffer | null = null,
  storageRate?: string,
): QA[] {
  const usdView = currency === "USD";
  const items: QA[] = [
    {
      // The brand question (owner, 27 Dec 2026: "Render faster. Get your time back.").
      q: "How do I speed up my render?",
      a: "Render on a faster GPU with more video memory. It is usually the biggest single gain.\n- On Coreframe you rent a Windows workstation with an RTX 5080 (16 GB) or RTX 5070 (12 GB) by the minute\n- Blender, D5 Render, Twinmotion and Unreal Engine are already installed\n- Your own computer stays free while the render runs\n- Settings help too: see our guide on how to speed up your render",
    },
    {
      q: "Is this a render farm?",
      a: "No. You get the whole machine, live.\n- Open D5, Twinmotion or Blender and work in the viewport\n- Change lighting and see it instantly\n- Only need unattended batch renders? A render farm is cheaper",
    },
    {
      q: "Is it a Linux GPU server over SSH?",
      a: "No. A Windows desktop, streamed to your laptop.\n- D5 Render, Blender, Twinmotion, Unreal Engine installed\n- Premiere Pro and After Effects installed, on your own Adobe account\n- Lumion and Enscape on your own licence\n- Need Linux, root or SSH? An AI GPU cloud suits you better",
    },
    {
      q: "What internet speed do I need?",
      a: `${BANDWIDTH_SENTENCE}\n- Stable latency matters as much as speed\n- Best test: try it on the connection you'll really use`,
    },
    {
      q: "Where do my files live, and who can see them?",
      a: `On your own drive, in India.\n- ${storage.paidGb} GB included\n- Kept until 30 days after your last paid top-up\n- On your own disk, what you install stays between sessions\n- Without one, the workstation resets after every session`,
    },
    {
      q: "Where is my data hosted?",
      a: "In India.\n- Tier II data centre in India\n- One customer per GPU at a time\n- Encrypted private stream",
    },
    {
      q: "Do I need to install anything?",
      a: "One small app: Coreframe Cloud Connect, for Windows or Mac.\n- Download it after sign-up\n- Sign in, pick a GPU, launch",
    },
    {
      q: "How am I charged?",
      a: `${adhocRate ? `${adhocRate.replace(/^from /, "From ")}/hr, billed per minute.` : "Billed per minute of use."}\n- ${usdView ? "No GST (export of services)" : "GST included"}\n- Paid from your prepaid wallet\n- No subscription, nothing charged automatically`,
    },
    // Real customer questions (owner, 7 Dec 2026): files in and out, and what a dropped connection costs.
    {
      q: "How do I move files between my PC and the workstation?",
      a: `With the Files page in the Coreframe Cloud Connect app.\n- Uploads go to your Coreframe drive, N: inside every workstation\n- Download from the same page\n- No size limit per file; big files resume if your connection drops\n- ${storage.paidGb} GB included${storageRate ? `, more at ${storageRate} per TB a month` : ""}`,
    },
    {
      q: "Does billing stop if my connection drops or I close the app?",
      a: "No. The session keeps running until you end it.\n- Reconnect and carry on where you were\n- Press End session in Connect when you finish\n- Or turn on \"end when I close the stream\" in Connect",
    },
    {
      q: usdView ? "Do I need ID documents?" : "Do I need Aadhaar or ID documents?",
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
      a: `Yes, two.\n- First, The Warm-up: 100 minutes on an RTX 5070 with your own disk, once per new account (see The Warm-up page)\n- Then your first top-up:\n${points.map((p) => `- ${p}`).join("\n")}`,
    });
  }

  // Small project pack questions (owner, 7 Dec 2026, from a real customer), only while the pack is on sale
  // in this currency; every number comes from the rate card's pack block.
  if (pack) {
    const m = (v: number) => formatMoney(v, currency);
    items.push(
      {
        q: `What happens to my disk when The Side Project ends?`,
        a: `It locks after ${pack.days} days; it is not deleted then.\n- Your files stay, but the disk can't start\n- No charge and no automatic renewal\n- Keep it within ${pack.keep_days} days: ${m(pack.keep_price)} for the first month, then ${m(pack.monthly_price)} a month\n- Not kept within ${pack.keep_days} days, it is removed\n- Emails before the end, at the lock and before removal`,
      },
      {
        q: "Are The Side Project's hours used by the minute?",
        a: `Yes. Only the minutes you are in a session come off your ${pack.hours} hours.\n- Unused minutes stay until the ${pack.days} days are up\n- After that, unused time expires`,
      },
    );
    if (intro) {
      items.push({
        q: "Can I buy The Side Project and still get the first top-up offer?",
        a: "Yes, you get both.\n- The Side Project does not count as your first top-up\n- Your first top-up after it still gets the new-customer offer",
      });
    }
  }

  return items;
}

export function ExplainerFaq({
  storage,
  intro,
  adhocRate,
  currency = "INR",
  columns = false,
  pack = null,
  storageRate,
}: {
  storage: StorageTerms;
  intro: IntroOffer | null;
  adhocRate?: string;
  currency?: Currency;
  /** The Small project pack on sale in this currency (adds its questions), else null. */
  pack?: ProjectPackOffer | null;
  /** Extra drive storage per TB a month, formatted ("₹999"). */
  storageRate?: string;
  /** Two lists side by side from lg, at the page width (the pay pages, 1 Dec 2026):
   *  the same questions and the same JSON-LD in half the height. */
  columns?: boolean;
}) {
  const faq = buildFaq(storage, intro, adhocRate, currency, pack, storageRate);
  const half = Math.ceil(faq.length / 2);

  return (
    <section id="faq" className={columns ? "cf-band scroll-mt-24 px-5" : "cf-wide scroll-mt-24 px-5 py-20"} data-cf-section="faq">
      <div className={columns ? "cf-page" : undefined}>
      <h2 className="cf-section-title">Questions</h2>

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
