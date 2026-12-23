import type { Metadata } from "next";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { BackgroundGlow } from "@/components/home/background-glow";
import { COMPANY, COMPANY_ADDRESS_FULL } from "@/lib/company";

/**
 * Terms of Service for every Coreframe service: accounts and the wallet, GPU
 * workstations and the free tool (CFD, Studio and the IFC checker removed 8 Dec 2026).
 *
 * Rewritten 18 Oct 2026 from the June 2026 page, which covered workstation rental
 * only. Each rule here is meant to match what the platform actually does (control
 * plane, Studio and the CFD runner); if the product changes, change this page in
 * the same release.
 *
 * House rules for this page:
 * - Never name the infrastructure, solver, AI-model or other vendors that run
 *   behind the scenes. Customers get "third-party providers", not names.
 * - Never publish costs, margins or machine sizes.
 * - Prices live on /pricing and in the app. Only the few figures customers need
 *   to understand a rule are repeated here, and the pricing page wins.
 * - Refunds are stated once, on /refund-policy; personal data once, on
 *   /privacy-policy. This page points to them instead of restating them.
 *
 * Paragraph strings accept [text](/path) links, rendered by `rich()` below, so
 * the copy can stay in plain data without escaping.
 */

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The terms for using Coreframe Cloud: your account and wallet, GPU workstations and the free tool.",
  alternates: {
    canonical: "/terms-of-service",
  },
};

const LAST_UPDATED = "23 December 2026";

type Block = string | { list: string[] };
type Part = { id: string; title: string; blocks: Block[] };

const parts: Part[] = [
  {
    id: "about",
    title: "1. About these terms",
    blocks: [
      `These terms are an agreement between you and ${COMPANY.displayName} ("Coreframe", "we", "us"), a company registered in Bengaluru, India (CIN ${COMPANY.cin}). They apply to everything we offer under the Coreframe Cloud name: the website, your account and wallet, GPU workstations, the Coreframe Cloud Connect desktop app and our free tool (together, the "Services").`,
      "When you create an account you are asked to tick a box to accept these terms and the Fair Use Policy. By creating an account, signing in, submitting a job or using a free tool, you accept these terms. If you use the Services for a company or firm, you accept them on its behalf and confirm you are authorised to do so; \"you\" then means both you and that organisation.",
      "Three other pages form part of these terms: our [Fair Use Policy](/fair-use-policy), our [Refund Policy](/refund-policy) and our [Privacy Policy](/privacy-policy). If your organisation has signed a separate service agreement or monthly plan with us, that agreement takes precedence where it differs from this page.",
    ],
  },
  {
    id: "accounts",
    title: "2. Eligibility and your account",
    blocks: [
      "You must be at least 18 years old and able to enter a binding contract. The Services are meant for professional and business use.",
      "To create an account you give us your name, email address, country (and state, in India) and a mobile number, which you confirm with a one-time code sent on WhatsApp. Indian regulations (CERT-In) require us to keep a verified contact number for anyone using our compute services. You can also sign in with Google. One mobile number can belong to only one account.",
      "One Coreframe account and one wallet pay for your workstation time, and your activity appears in your account.",
      "Keep your account details accurate and your sign-in methods secure. You are responsible for everything done through your account. Accounts are personal: don't share your login. If your team needs access, each person should have their own login in an organisation (section 3). Tell us straight away at the address in section 20 if you think someone else has used your account.",
      "Your billing country decides your account currency when you sign up: Indian rupees (INR) for India, US dollars (USD) for everywhere else. The currency is fixed once set. Indian accounts need an Indian (+91) mobile number. If the payment details on an INR account point to a billing country outside India, we may pause further top-ups while we review the account, withhold promotional credit, or move the account to USD billing. Money you actually paid is always credited.",
    ],
  },
  {
    id: "teams",
    title: "3. Teams and organisations",
    blocks: [
      "You can create an organisation and invite colleagues with a join code or invitation. Each member has their own login and their own sessions. An organisation administrator can invite, approve and remove members and set the organisation's billing details, such as its GSTIN.",
      "Usage by members is billed to the organisation: either to one shared wallet held by the organisation's billing contact, or, where we have agreed it in writing, invoiced monthly. The organisation is responsible for all usage by its members.",
      "Monthly plans (shown on our [Team plans](/enterprise) page) include a set number of team logins, GPU hours and storage for a minimum term. Included hours do not carry over to the next month. Hours above the plan are charged at the plan's overage rate. The plan's details and any signed agreement govern those accounts.",
    ],
  },
  {
    id: "wallet",
    title: "4. Wallet, prices and payment",
    blocks: [
      "Our Services are prepaid. You add money to your Coreframe wallet and the Services draw from it. Nothing is charged to your card automatically, and there is no subscription running in the background (apart from a monthly plan your organisation has signed up to).",
      "Current prices, minimum and maximum top-ups, bonus credit on larger top-ups and any new-customer offer are shown on our [pricing page](/pricing) and in the app at the time you pay. We may change prices for the future; a change never affects money already in your wallet or a session already running.",
      {
        list: [
          "Rupee prices include 18% GST unless they are marked \"+ GST\". US dollar prices carry no GST, because services billed outside India are an export of services.",
          "We issue a tax invoice for every top-up at the moment you pay (an invoice in US dollars for USD accounts). The top-up itself is the supply, which is why wallet money is not refundable on request. See the [Refund Policy](/refund-policy).",
          "Wallet credit is valid for one year from purchase. Your oldest credit is spent first.",
          "Promotional credit (bonus credit and any new-customer offer) is not cash, has no cash value, cannot be refunded or transferred, and may have a shorter validity and limits on what it can be spent on. These are stated with the offer. For example, the new-customer offer is for GPU workstation time only and is one per customer.",
          "Payments are processed by our payment partner. We do not store your full card number.",
          "Your wallet never goes below zero. If your balance cannot cover a charge, the Service that needs it will not start, or will stop.",
        ],
      },
      "If you think a charge is wrong, contact us before going to your bank. Duplicate and failed payments are always refunded in full. A chargeback against a legitimate charge suspends the account while we investigate.",
    ],
  },
  {
    id: "workstations",
    title: "5. GPU workstations",
    blocks: [
      "A workstation is a whole remote Windows machine with a dedicated GPU, chosen from the GPUs listed on our pricing page, which you open through the Coreframe Cloud Connect desktop app. Only one session per account runs at a time, from one device.",
      {
        list: [
          "Billing is per minute, from when you connect (the moment the remote stream starts) until the session ends. Part-minutes count as a full minute. Setting up the machine is not charged.",
          "If you don't connect within 10 minutes of your workstation being ready, it shuts down and those 10 minutes are charged. If a connection fails on our side, nothing is charged.",
          "You need enough balance to start a session (currently at least 15 minutes of credit). We warn you when your balance is running low, and the session may end when it runs out.",
          "A session keeps running, and is billed, until you end it in Connect, your balance runs out, or it has been idle for 2 hours (no stream open and almost no GPU or CPU use). We email you 15 minutes before an idle session ends, and work that keeps the GPU or CPU busy, such as a render, keeps the session running, even if you close the stream or switch off your own computer. It also ends automatically if nobody connects within 10 minutes of the workstation being ready (charged as above), or if the workstation stops responding for 20 minutes (billed only up to its last response). If you choose \"end the session\" in Connect, it ends 15 minutes after the stream stops or when the Connect app loses contact with us and does not reconnect within a few minutes. You are billed only up to that point.",
        ],
      },
      "What happens to your files:",
      {
        list: [
          "Your persistent drive keeps your project files between sessions, tied to your account. Your drive starts with your first paid top-up and includes 50 GB. If you need more, ask us. We will tell you the price, and give you at least 30 days' notice, before we start charging for storage above the included amount.",
          "Everything else on the machine is temporary. At the end of every session, the workstation is wiped and restored to a clean image, including the desktop, downloads, scratch drive, caches and any software you installed yourself. Save your work to your persistent drive before you end a session.",
          "Keep your own backups of anything important. We look after storage carefully, but no storage is immune to failure.",
        ],
      },
      "Software. Some applications come preinstalled on the standard image. They are provided as is, and the vendor's own licence terms apply to your use of them. Commercial software that is licensed to you (for example, your own rendering or design subscription) stays your responsibility: you sign in with your own licence, and you must comply with its terms, including any restrictions on use in the cloud. We never supply licences for commercial software. If you install software yourself, you are responsible for having the right to use it.",
    ],
  },
  {
    id: "free-tools",
    title: "6. Free tool",
    blocks: [
      "Our free tool, the DWG dimension checker, needs no account. The file you upload is read to produce the report and then deleted. If you choose to create a share link, we keep the report (not your model) for 90 days so the link works.",
      "The free tool is provided as is, without any commitment that they are available or error-free. Its reports are automated checks to help you review your own work: we are not the engineer of record and we sign off nothing. Re-verify anything you rely on.",
    ],
  },
  {
    id: "acceptable-use",
    title: "7. Acceptable use",
    blocks: [
      "Use the Services lawfully and for legitimate professional work, such as design and visualisation, rendering, engineering, simulation and AI work. You must not use them, or let anyone else use them, to:",
      {
        list: [
          "mine cryptocurrency, or run blockchain mining or validation nodes;",
          "break the law, or store, create or share illegal content, including child sexual abuse material, or sexually explicit content;",
          "infringe anyone's copyright, trademarks or other rights, including by using software without a valid licence;",
          "attack, scan, probe or gain unauthorised access to any network, system or account (ours or anyone else's), crack passwords, or create or distribute malware;",
          "send spam, run phishing, or operate proxies or anonymising services for others;",
          "resell, rent out, sublicense or share access to the Services, or offer them to third parties as your own, without our written agreement;",
          "get around our limits, billing, metering or security, or open several accounts to claim free or promotional use more than once;",
          "copy, reverse engineer or interfere with the Services, or use automated means to access them except through features we provide for that purpose;",
          "upload content that you do not have the right to use, or that contains someone's personal data without a lawful basis.",
        ],
      },
      "We may investigate suspected misuse and, where the law requires, report it to the authorities.",
    ],
  },
  {
    id: "your-content",
    title: "8. Your content",
    blocks: [
      "Your content means the files, drawings, models, images, prompts and other material you upload, and the results we produce for you from them (for example, reports).",
      {
        list: [
          "You own your content. Between you and us, you own the results we produce for you, to the extent the law allows.",
          "You give us permission to host, copy, process and transmit your content only as needed to provide the Services to you, to keep them secure, and to comply with the law. This permission ends when your content is deleted, except for copies we must keep by law.",
          "Your content is confidential. We do not sell it, publish it or show it to other customers, and our staff access it only to run the Services, help you when you ask, or investigate misuse.",
          "We do not use your files to train or improve AI models.",
          "You are responsible for your content: that you have the rights to it, and that it is accurate and lawful.",
        ],
      },
    ],
  },
  {
    id: "data",
    title: "9. Storage, retention and personal data",
    blocks: [
      "We store your content in India. Files on your project drive are kept until 30 days pass without a paid top-up; any paid top-up restarts the 30 days. If you bought a pass, pack or plan with an end date, they are kept until 10 days after it ends, if that is later. My disk is a separate monthly subscription and is kept while it is paid. To have your content deleted sooner, or to close your account, email us and we will delete it within 30 days, except what we must keep by law.",
      "We keep records that Indian law requires us to keep, even after you delete content or close your account, for the periods the law sets. These include tax invoices and billing records under GST law, and records of who used our compute services, when and from where, as required by the directions of CERT-In (the Indian Computer Emergency Response Team).",
      "How we handle your personal data, and your rights under India's Digital Personal Data Protection Act, 2023, are set out in our [Privacy Policy](/privacy-policy).",
    ],
  },
  {
    id: "our-ip",
    title: "10. Our intellectual property",
    blocks: [
      "The Services, our software (including the Connect app), the website, our reports and templates, and the Coreframe name and logo belong to us or our licensors. We give you a limited, non-exclusive, non-transferable right to use them while your account is active and only under these terms. You may share your reports and results as you wish. If you send us feedback or ideas, we may use them without any obligation to you.",
    ],
  },
  {
    id: "third-party",
    title: "11. Third-party software and services",
    blocks: [
      "The Services include and rely on software and services from third parties, including open-source software, AI models and infrastructure providers. Third-party software on a workstation is subject to its own licence terms. We are not responsible for third-party software, for changes its vendors make, or for websites and services we link to.",
    ],
  },
  {
    id: "availability",
    title: "12. Availability and changes to the Services",
    blocks: [
      "We work hard to keep the Services running, but we do not guarantee that they will always be available, uninterrupted or error-free, or that a workstation will be free whenever you want one. We may carry out maintenance, which we try to schedule outside working hours.",
      "If a workstation fails because of a fault on our side, we credit the affected session time back to your wallet, as set out in the [Refund Policy](/refund-policy).",
      "We may change, add or withdraw features and services. If we withdraw a paid service, we will give you reasonable notice, and any credit in your wallet stays usable on our other services.",
    ],
  },
  {
    id: "suspension",
    title: "13. Suspension and termination",
    blocks: [
      "You may stop using the Services at any time and ask us to close your account. Wallet money is not refunded when you close an account (see the [Refund Policy](/refund-policy)), so use it first.",
      "We may suspend or close your account, end a running session or refuse a job, if you break these terms, if we reasonably suspect fraud, misuse or a security risk, if a payment is reversed or charged back, or if the law or an authority requires it. Where it is reasonable and lawful, we will tell you first and give you a chance to put things right. If we close your account without any fault on your part, we will refund the unused paid balance in your wallet.",
      "After closure, you can ask us for a copy of your content for 30 days, after which we may delete it. Sections 4 (on charges already incurred), 8, 9, and 13 to 19 survive closure.",
    ],
  },
  {
    id: "disclaimer",
    title: "14. Disclaimers",
    blocks: [
      "Apart from what these terms expressly promise, the Services, results, reports, generated images and free tools are provided \"as is\" and \"as available\". To the extent the law allows, we give no other warranties or conditions, express or implied, including that they will be fit for a particular purpose, accurate, or meet your requirements. Nothing in these terms limits a right you have under a law that cannot be excluded by contract.",
    ],
  },
  {
    id: "liability",
    title: "15. Limitation of liability",
    blocks: [
      "To the extent the law allows:",
      {
        list: [
          "we are not liable for any indirect, incidental, special or consequential loss, or for loss of profit, revenue, business, contracts, goodwill or data, or for the cost of replacement services;",
          "we are not liable for loss caused by engineering, design, construction or business decisions made using our results, reports or images;",
          "our total liability to you for all claims arising from the Services is limited to the amount you paid us for the Services in the three months before the event giving rise to the claim.",
        ],
      },
      "These limits do not apply to liability that cannot be limited by law, such as liability for fraud or for death or personal injury caused by negligence.",
    ],
  },
  {
    id: "indemnity",
    title: "16. Indemnity",
    blocks: [
      "You will compensate us for any claims, losses, fines and reasonable costs (including legal fees) that arise from your content, your breach of these terms or the law, or your use of software you are not licensed to use.",
    ],
  },
  {
    id: "force-majeure",
    title: "17. Events beyond our control",
    blocks: [
      "We are not responsible for delays or failures caused by events beyond our reasonable control, such as power or internet outages, failures of third-party providers, natural disasters, epidemics, war, civil unrest, government action or cyberattacks. We will do what we reasonably can to limit the impact and restore the Services.",
    ],
  },
  {
    id: "changes",
    title: "18. Changes to these terms",
    blocks: [
      "We may update these terms from time to time. The date at the top of this page shows the latest version. If a change materially affects you, we will tell you by email or in the app at least 15 days before it takes effect, except where the change is required by law or is needed urgently for security. If you keep using the Services after a change takes effect, you accept the new terms. If you do not agree, stop using the Services and ask us to close your account.",
    ],
  },
  {
    id: "law",
    title: "19. Governing law and disputes",
    blocks: [
      "These terms are governed by the laws of India. Please contact us first, and we will try to resolve any dispute informally. Subject to that, the courts at Bengaluru, Karnataka have exclusive jurisdiction.",
      "Other terms. If any part of these terms is found to be unenforceable, the rest still applies. If we do not enforce a right straight away, we have not given it up. You may not transfer your account or these terms without our written consent; we may transfer them to a company that takes over our business. These terms, together with the policies they refer to (and any signed agreement), are the whole agreement between us about the Services.",
    ],
  },
];

/** Renders [text](href) links inside a plain paragraph string. */
function rich(text: string): ReactNode {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(
      <Link key={m.index} href={m[2]} className="text-blue hover:underline">
        {m[1]}
      </Link>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out.map((n, i) => <Fragment key={i}>{n}</Fragment>);
}

function BlockView({ block }: { block: Block }) {
  if (typeof block === "string") return <p>{rich(block)}</p>;
  return (
    <ul className="list-disc space-y-2 pl-6">
      {block.list.map((item) => (
        <li key={item}>{rich(item)}</li>
      ))}
    </ul>
  );
}

export default function TermsOfServicePage() {
  return (
    <>
    <section className="cf-section cf-pagehero px-5">
      <div className="cf-wide">
            <div className="cf-eyebrow">
              Legal
            </div>
            <h1 className="cf-display mt-4">
              Terms of Service
            </h1>
            <p className="mt-4 cf-eyebrow">
              Last Updated: {LAST_UPDATED} · Effective: {LAST_UPDATED}
            </p>
      </div>
    </section>
    <main className="relative min-h-screen border-b border-rule text-ink">
      <BackgroundGlow />

      <div className="relative mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="rounded-cf border border-rule bg-paper-2 border-l-2 border-l-blue px-6 py-5">
          <p className="text-base leading-7 text-ink-2">
            <span className="font-semibold">In short:</span>{" "}
            one account and one prepaid
            wallet pay for your workstations. You pay for what you use, at the
            prices shown before you pay. Your files are yours and stay
            confidential. Don&rsquo;t misuse the machines.
          </p>
        </div>

        <nav aria-label="Contents" className="mt-10 rounded-cf border border-rule px-6 py-5">
          <p className="cf-eyebrow">Contents</p>
          <ol className="mt-3 grid gap-x-8 gap-y-1.5 text-[15px] leading-6 sm:grid-cols-2">
            {[...parts, { id: "contact", title: "20. Grievance officer and contact" }].map((p) => (
              <li key={p.id}>
                <a href={`#${p.id}`} className="text-blue hover:underline">
                  {p.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-10 space-y-10 text-base leading-8 text-ink-2">
          {parts.map((part) => (
            <section key={part.id} id={part.id} className="scroll-mt-24">
              <h2 className="cf-section-title">{part.title}</h2>
              <div className="mt-3 space-y-4">
                {part.blocks.map((block, i) => (
                  <BlockView key={i} block={block} />
                ))}
              </div>
            </section>
          ))}

          <section id="contact" className="scroll-mt-24">
            <h2 className="cf-section-title">20. Grievance officer and contact</h2>
            <div className="mt-3 space-y-4">
              <p>
                For questions about these terms, support, or a complaint about the
                Services or about content, write to our Grievance Officer. We
                acknowledge complaints within two business days and aim to resolve them
                within 15 days.
              </p>
              <p>
                Grievance Officer, {COMPANY.displayName}
                <br />
                Email:{" "}
                <Link href={`mailto:${COMPANY.email}`} className="text-blue hover:underline">
                  {COMPANY.email}
                </Link>
                <br />
                WhatsApp:{" "}
                <Link href={COMPANY.whatsapp} target="_blank" rel="noreferrer" className="text-blue hover:underline">
                  +91 86603 29019
                </Link>
              </p>
              <p className="text-sm leading-6 text-ink-2">
                {COMPANY.legalName}
                <br />
                {COMPANY_ADDRESS_FULL}
                <br />
                GSTIN {COMPANY.gstin} · CIN {COMPANY.cin}
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
    </>
  );
}
