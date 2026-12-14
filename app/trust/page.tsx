import type { Metadata } from "next";
import Link from "next/link";
import { PageByline } from "@/components/seo/page-byline";
import { JsonLd } from "@/components/seo/json-ld";
import { Fold } from "@/components/visuals/fold";
import { BackgroundGlow } from "@/components/home/background-glow";
import { breadcrumbList, faqPage, OG_IMAGE } from "@/lib/seo";
import { COMPANY, COMPANY_ADDRESS_FULL } from "@/lib/company";
import { NODE } from "@/lib/node-spec";
import { FaqList } from "@/components/ui/faq-list";

/**
 * /trust, "Is my data safe on Coreframe?" (rebuilt 14 Dec 2026, owner: "create
 * that trust page as recommended, will go for audits later").
 *
 * Every claim here was checked against the running system on 14 Dec 2026:
 * - private disk + network isolation: the firewall on every customer VM lets it
 *   reach only the customer file share, nothing else on the office network;
 * - project drive: one private folder per account (folder permissions for that
 *   account only, read back by a daily check);
 * - uploads scanned for malware before delivery (Connect uploads only, so the
 *   wording says "files you upload with Coreframe Connect");
 * - staff admin sign-in needs a two-factor code (enforced on the server);
 * - retention wording copied from Terms s9 / Privacy s7.
 *
 * NOT CLAIMED, on purpose: encryption at rest (not switched on), any
 * certification or audit (none yet; the owner plans audits later), a data
 * centre tier (workstations also run on our own machines), uptime numbers,
 * "bank-grade" or "100% secure", and any supplier or software name. No price,
 * so no /usd copy.
 */
const PATH = "/trust";

export const metadata: Metadata = {
  title: { absolute: "Is My Data Safe on Coreframe? Security and Privacy | Coreframe" },
  description:
    "How Coreframe keeps your files private: your own drive no other customer can reach, encrypted connections, malware-scanned uploads, a clean workstation every session, data kept in India.",
  alternates: { canonical: PATH },
  openGraph: {
    images: [OG_IMAGE],
    title: "Is my data safe on Coreframe?",
    description:
      "Your own private drive, encrypted connections, malware-scanned uploads, a clean workstation every session, and your data kept in India.",
    url: `https://www.coreframecloud.com${PATH}`,
    type: "article",
  },
};

/** The proof blocks: short claim, one plain sentence of how. */
const FACTS: { k: string; v: string }[] = [
  { k: "Your drive is yours alone", v: "Your project files sit in a private folder that only your account can open. Other customers' workstations cannot reach it." },
  { k: "Workstations are walled off", v: "Each workstation can reach the internet and your own drive, and nothing else on our network: not other customers' machines, not our systems." },
  { k: "One customer per GPU", v: "A whole card for one customer at a time, never a shared or sliced GPU." },
  { k: "Clean every session", v: "A one-time session starts from a fresh copy of the workstation and is reset when it ends, so nothing is left behind for the next person." },
  { k: "Encrypted connections", v: `The desktop streams at up to ${NODE.stream} over an encrypted connection, and the website, the app and file uploads all use encrypted connections too.` },
  { k: "Uploads scanned for malware", v: "Files you upload with Coreframe Connect are checked for malware before they reach your drive. Anything harmful is blocked." },
  { k: "We don't look at your work", v: "Our staff do not open or read the files on your workstation or your drive. That is company policy." },
  { k: "Staff sign-in needs two steps", v: "Our admin tools need a password and a one-time code from an authenticator app." },
  { k: "Signed Mac and Windows app", v: `The Coreframe Connect installer is signed by ${COMPANY.displayName}; the Mac app is also notarized by Apple.` },
  { k: "Data stays in India", v: "Your workstation, your files and our systems are in India. Nothing is stored or processed abroad." },
  { k: "Deleted when you say so", v: "Ask us and we delete your data within 30 days, except what the law requires us to keep." },
];

const FAQS: { q: string; a: string }[] = [
  {
    q: "Is my data safe on Coreframe?",
    a: "Your project files sit in a private folder that only your account can open, every workstation is walled off from other customers and from our own systems, connections are encrypted, uploads are scanned for malware, and our staff do not open your files. Everything stays in India.",
  },
  {
    q: "Can other customers see my files?",
    a: "No. Your drive is a private folder for your account only, and each workstation can reach only its own customer's drive and the internet. A GPU is never shared between customers.",
  },
  {
    q: "Do Coreframe staff look at my files?",
    a: "No. Our policy is that staff do not open or read the files on your workstation or drive. Our admin tools need a password and a one-time code to sign in.",
  },
  {
    q: "Where is my data stored?",
    a: "In India. The workstations, your files and our systems are all in India, and nothing is stored or processed abroad.",
  },
  {
    q: "What happens to the workstation after my session?",
    a: "A one-time session is reset to a fresh copy when it ends, so nothing from your session is left for the next person. Your project files are not on that workstation: they stay on your private drive between sessions. If you have My disk, your own Windows disk is kept for you alone while it is paid.",
  },
  {
    q: "How long are my files kept, and can I have them deleted?",
    a: "Files on your project drive are kept until 30 days pass without a paid top-up; any paid top-up restarts the 30 days. If you bought a pass, pack or plan with an end date, they are kept until 10 days after it ends, if that is later. My disk is kept while it is paid. Ask us and we delete your data within 30 days, except what the law requires us to keep.",
  },
  {
    q: "Are uploaded files checked for viruses?",
    a: "Yes. Files you upload with Coreframe Connect are checked for malware before they reach your drive, and anything harmful is blocked.",
  },
  {
    q: "Is the connection encrypted?",
    a: `Yes. The desktop streams at up to ${NODE.stream} over an encrypted connection through the Coreframe Connect app for Windows or Mac. There is no browser session and no remote desktop port for you to open.`,
  },
  {
    q: "Do you have a security summary or a data processing agreement?",
    a: "Yes. Email support@coreframecloud.com and we will send our one-page security summary and a data processing agreement for your company to review.",
  },
  {
    q: "Who is the company behind Coreframe Cloud?",
    a: `${COMPANY.displayName}, a private limited company registered in India (CIN ${COMPANY.cin}, GSTIN ${COMPANY.gstin}).`,
  },
];

const LINK = "text-blue underline underline-offset-4";

export default function TrustPage() {
  return (
    <div className="relative min-h-screen text-ink">
      <BackgroundGlow />
      <JsonLd data={faqPage(FAQS)} />
      <JsonLd data={breadcrumbList([{ name: "Security and data", path: PATH }])} />

      <section className="cf-section cf-pagehero px-5">
        <div className="cf-col">
          <p className="cf-eyebrow mb-5">Security and privacy</p>
          <h1 className="cf-display">Your files stay yours.</h1>
          <p className="cf-lead mt-[22px]">
            Your work runs on a private workstation, your files sit on a drive only your account can open,
            and <strong className="font-semibold text-ink">everything stays in India</strong>. Here is exactly how.
          </p>
          <PageByline path={PATH} className="mt-4 opacity-75" />
        </div>
      </section>

      <main className="relative cf-section px-5">
        <div className="cf-col">
          <section aria-labelledby="at-a-glance">
            <h2 id="at-a-glance" className="cf-section-title">How we keep your work private.</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {FACTS.map((f) => (
                <li key={f.k} className="rounded-cf border border-rule bg-paper-2 px-5 py-4">
                  <p className="font-heading text-[17px] leading-6 font-medium text-ink">{f.k}</p>
                  <p className="mt-1.5 text-[14px] leading-6 text-ink-2">{f.v}</p>
                </li>
              ))}
            </ul>
          </section>

          <Fold title="The company.">
            <dl className="mt-4 divide-y divide-rule rounded-cf border border-rule bg-paper-2">
              {[
                ["Brand", "Coreframe Cloud"],
                ["Legal entity", COMPANY.displayName],
                ["CIN", COMPANY.cin],
                ["GSTIN", COMPANY.gstin],
                ["Registered office", COMPANY_ADDRESS_FULL],
                ["Data location", "India"],
                ["Customers", "Worldwide"],
                ["Contact", `${COMPANY.email} · WhatsApp ${COMPANY.phone}`],
              ].map(([k, v]) => (
                <div key={k} className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:gap-6">
                  <dt className="shrink-0 text-sm text-ink-2 sm:w-44">{k}</dt>
                  <dd className="min-w-0 text-sm break-words text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </Fold>

          <Fold title="Billing, invoices and teams.">
            <ul className="mt-4 leading-8 text-ink-2 list-disc space-y-1.5 pl-5">
              <li>You pay from a prepaid wallet and are billed per minute from when you connect.</li>
              <li>Nothing is charged automatically and there is no lock-in.</li>
              <li>Accounts billed in India get a GST tax invoice for every top-up; accounts billed outside India pay in US dollars with no GST and get an invoice for every top-up too.</li>
              <li>Team accounts can have several admins, a login per member and a monthly spending limit per member.{" "} <Link href="/enterprise" className={LINK}> Team plans </Link> .</li>
            </ul>
          </Fold>

          <Fold title="Policies.">
            <ul className="mt-4 leading-8 text-ink-2 list-disc space-y-1.5 pl-5">
              <li>How we handle personal data, including breach notification under India&rsquo;s DPDP Act, is in the{" "} <Link href="/privacy-policy" className={LINK}> privacy policy </Link> . Questions or complaints about your data go to our Grievance Officer at support@coreframecloud.com.</li>
              <li>What you may run on a workstation is in the{" "} <Link href="/fair-use-policy" className={LINK}> fair use policy </Link> , and the agreement itself is the{" "} <Link href="/terms-of-service" className={LINK}> terms of service </Link> .</li>
            </ul>
          </Fold>

          <section className="mt-14">
            <h2 className="cf-section-title">Questions.</h2>
            <FaqList items={FAQS} heading className="mt-6" />
          </section>

          <section className="mt-14 rounded-cf border border-rule p-6">
            <h2 className="cf-section-title">Security questions?</h2>
            <p className="mt-3 leading-7 text-ink-2">
              Email{" "}
              <a href="mailto:support@coreframecloud.com" className={LINK}>
                support@coreframecloud.com
              </a>
              . We can share a one-page security summary and a data processing agreement on request,
              and we answer security questionnaires from companies.
            </p>
          </section>

          <nav className="mt-14 border-t border-rule pt-8">
            <p className="cf-eyebrow mb-4">Related</p>
            <ul className="space-y-1">
              {[
                ["/about", "What Coreframe Cloud is"],
                ["/how-to-use", "How to use Coreframe"],
                ["/virtual-workstation-vs-gpu-server", "Cloud virtual workstation vs a GPU server"],
                ["/pricing", "Pricing for every GPU"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="inline-flex min-h-[44px] items-center text-blue hover:underline">
                    {label} →
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </main>
    </div>
  );
}
