import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { ORG_ID, SITE, breadcrumbList, faqPage, regionalOffers } from "@/lib/seo";
import { formatMoney, type Currency } from "@/lib/money";
import Link from "next/link";
import { PageHeroBg, type HeroImage } from "@/components/page-hero-bg";
import { PageByline } from "@/components/seo/page-byline";

/** Gemini-generated studio scene (owner's pick, 1 Dec 2026); never called a customer. */
const ENTERPRISE_HERO: HeroImage = {
  src: "/visuals/gen-enterprise-studio-2880.webp",
  w: 2880,
  h: 1607,
  alt: "A busy design studio: a team at a long shared desk with monitors showing colourful 3D artwork, prints pinned on the walls",
  pos: "60% 55%",
  posMobile: "70% 50%",
  fade: true,
};
import {
  getRateCard,
  planTiers,
  quotePlans,
  entryPlanFee,
  storageRatePerTb,
  planStorageIsFree,
  taxWords,
  type RateCardPlan,
} from "@/lib/rate-card";
import { Clock, Cloud, UserRound, ReceiptText } from "lucide-react";
import { TeamStorageDiagram } from "@/components/visuals/diagrams";
import { FaqList } from "@/components/ui/faq-list";
import { PlanConfigurator } from "@/components/enterprise/plan-configurator";
import { ladderDisk, ladderLoyalty, type DiskOffer } from "@/lib/offer-ladder";

const TITLE = "Team Plans: Shared GPU Hours for Studios | Coreframe";
const KEYWORDS = [
  "team GPU plan India",
  "cloud GPU plan India",
  "GPU workstation monthly plan India",
  "cloud rendering subscription India",
  "D5 Render monthly plan India",
  "architecture studio cloud GPU",
];

/** "2–5 TB" across the priced plans, from the rate card. */
function storageRange(plans: RateCardPlan[]): string | null {
  const tb = plans.map((p) => p.included_storage_gb / 1024).filter((n) => n > 0);
  if (!tb.length) return null;
  const lo = Math.min(...tb), hi = Math.max(...tb);
  const f = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
  return lo === hi ? `${f(lo)} TB` : `${f(lo)}–${f(hi)} TB`;
}

/**
 * Title, description and canonical (SEO review 18 Oct 2026, 3.7). The entry
 * fee in the description is read from the rate card at render time (the page
 * renders per request); without a rate card the description carries no price
 * rather than a typed one. In the page's currency only (owner, 18 Oct 2026):
 * this view renders /enterprise in rupees and /usd/enterprise in dollars
 * (proxy.ts rewrites a visitor outside India).
 */
export async function enterpriseMetadata(currency: Currency): Promise<Metadata> {
  const card = await getRateCard();
  const fee = entryPlanFee(card, currency);
  const storage = storageRange(planTiers(card));
  const description =
    // Kept under 160 characters (22 Oct 2026): it was 162 and truncated.
    `Team plans for design studios: one shared pool of GPU workstation hours, ${storage ? `${storage} shared storage` : "shared storage"}, ` +
    `a login per person, one ${currency === "USD" ? "invoice, no GST" : "GST invoice"}.${fee ? ` From ${fee}/month.` : ""}`;
  return {
    title: { absolute: TITLE },
    description,
    keywords: KEYWORDS,
    alternates: { canonical: "/enterprise" },
  };
}

/**
 * PRESENTATION ONLY. Every number on this page — monthly fee, included hours,
 * seats, storage, retention and the overage rate — now comes from the `plans`
 * table via /public/rate-card. This map carries the things a database row has
 * no opinion about: which card wears the "Most Popular" badge, and which tier
 * is a dedicated node.
 *
 * Until 18 Aug 2026 the whole table was hardcoded here, and it was the reason
 * the plans table was invented: an operator could change a tier in the admin
 * panel and this page would keep quoting the old figures at the exact customer
 * about to sign for them. Unknown plan names fall through to the defaults, so a
 * new tier added in the admin panel appears here on its own.
 */
/**
 * Column count follows the number of plans.
 *
 * This was a fixed `xl:grid-cols-4` while the catalogue holds three tiers, so
 * each card got a quarter of the row and sat ~25% narrower than it needed to.
 * That narrowness is what wrapped "Included GPU-hrs / mo" onto two lines on
 * some cards and not others, which is what pushed every row below it out of
 * alignment. The cards looked randomly aligned; they were just different
 * heights for content reasons.
 *
 * Written as whole literal class strings, not composed at runtime: Tailwind
 * scans source text, so a class built by concatenation is a class that does not
 * exist in the stylesheet. Every one of them starts at one column — a phone
 * gets a single stack whatever the catalogue holds.
 */
const GRID_BY_COUNT: Record<number, string> = {
  1: "max-w-md",
  2: "md:grid-cols-2",
  3: "md:grid-cols-2 lg:grid-cols-3",
};
const GRID_FALLBACK = "md:grid-cols-2 xl:grid-cols-4";

// Team plans, renamed from "Studio plans" 18 Oct 2026. getRateCard() already
// maps the old names, but both spellings stay here so the badge survives either
// side of the plans-table migration whatever path the name took.
const PLAN_PRESENTATION: Record<string, { highlight?: boolean; dedicated?: boolean }> = {
  "Medium Team": { highlight: true },
  "Medium Firm": { highlight: true },
  "Large Team (Dedicated)": { dedicated: true },
  "Big Firm Dedicated": { dedicated: true },
};

function inr(n: number): string {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}



/**
 * /enterprise, rewritten 11 Oct 2026 for studio owners (owner's brief): plain
 * words, short lines, pictures instead of paragraphs. Four ideas, the plan
 * cards (every figure from the live rate card), a short FAQ and sign-up.
 * No protocol or storage internals on this page.
 */
const IDEAS = [
  { icon: Clock, title: "One shared pool of hours", line: "The hours belong to the studio. Whoever is on deadline uses them." },
  { icon: Cloud, title: "Shared cloud storage", line: "One big studio drive. Every project, texture and library in one place." },
  { icon: UserRound, title: "A login for each person", line: "Everyone signs in as themselves. The admin approves who joins." },
  { icon: ReceiptText, title: "One bill, one admin", line: "One GST invoice for the whole team. See who used what." },
];

export default async function EnterpriseView({ currency }: { currency: Currency }) {
  const usdView = currency === "USD";
  const ideas = usdView
    ? IDEAS.map((i) => (i.icon === ReceiptText ? { ...i, line: "One invoice for the whole team. See who used what." } : i))
    : IDEAS;
  const card = await getRateCard();
  const priced = planTiers(card);
  const plans = [...priced, ...quotePlans(card)];
  const storageRateNumber = card?.storage_rate_rupees_per_tb_month ?? null;
  const adhocNumber =
    card?.gpus.find((g) => !g.quote_on_request && g.hourly_rate_rupees != null)
      ?.hourly_rate_rupees ?? null;
  const fromFee = entryPlanFee(card, currency);
  const disk = ladderDisk(card, currency);
  const loyalty = ladderLoyalty(card, currency);
  const storageRate = storageRatePerTb(card, currency);

  // The answer-first passage and the per-plan Offers (SEO review 18 Oct 2026, 3.7).
  const teamLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE}/enterprise#team-plans`,
    name: "Team plans: shared GPU workstation hours for studios",
    serviceType: "Monthly cloud GPU workstation plan",
    provider: { "@id": ORG_ID },
    url: `${SITE}/enterprise`,
    isRelatedTo: { "@id": `${SITE}/#gpu-workstation-service` },
    offers: priced.flatMap((p) =>
      p.usd_monthly_fee
        ? regionalOffers({
            name: `Team plan: ${p.name}`,
            inr: p.monthly_fee_rupees,
            usd: p.usd_monthly_fee,
            url: `${SITE}/enterprise#plans`,
            description: `${p.included_gpu_hours} GPU-hours a month, ${p.named_seats} logins, ${Math.round(p.included_storage_gb / 1024)} TB storage${p.commitment_months ? `, ${p.commitment_months}-month commitment` : ""}.`,
            unit: { unitText: "month", billingDuration: "P1M" },
          })
        : [],
    ),
  };

  // Pointer answers ("Lead.\n- point"; FaqList draws the list, faqPage() sends plain text).
  const faqs = [
    { q: "How many people can use one plan?", a: "A set number of team logins per plan.\n- The number is on each plan card\n- Everyone signs in with their own account" },
    { q: "What if we use more hours than the plan includes?", a: "You keep working.\n- Extra hours are charged at the plan's lower hourly rate\n- The rate is on each plan card" },
    { q: "Can the hours be used on any GPU?", a: "No, on the GPU you pick.\n- Each plan is bought for one GPU type\n- Other GPUs bill at the pay-as-you-go rate" },
    { q: "How do we pay for a plan?", a: "Upfront, each month, from your team wallet.\n- The plan renews when the wallet covers the next month\n- Members' own wallets are never charged for the plan" },
    { q: "Do we need our own software licences?", a: "For paid software, yes.\n- Lumion and similar tools run on your own licence\n- D5 Render, Blender and Twinmotion come installed" },
    usdView
      ? { q: "Is there GST?", a: "No.\n- Plans billed in US dollars carry no GST (export of services)\n- The invoice is in US dollars" }
      : { q: "Is GST included?", a: "Yes.\n- Every price includes 18% GST\n- The invoice shows the split, so you can claim input tax credit" },
    ...(storageRate ? [{ q: "Can we add more storage?", a: `Yes, at ${storageRate} per TB a month, ${taxWords(currency)}.` }] : []),
  ];

  // Exactly one plan is "Most popular": the one the API marks (popular /
  // featured, when it sends either), else the one named in PLAN_PRESENTATION,
  // else the middle plan.
  const flagged = plans.find((p) => (p as { popular?: boolean; featured?: boolean }).popular || (p as { featured?: boolean }).featured);
  const popularName = (flagged ?? plans.find((p) => PLAN_PRESENTATION[p.name]?.highlight) ?? plans[Math.floor((plans.length - 1) / 2)])?.name ?? null;

  return (
    <div className="relative min-h-screen bg-paper text-ink">
      <JsonLd data={breadcrumbList([{ name: "Team plans", path: "/enterprise" }])} />
      <JsonLd data={faqPage(faqs)} />
      {teamLd.offers.length ? <JsonLd data={teamLd} /> : null}

      <main className="relative">
        {/* The hero (owner, 1 Dec 2026, evening): the same photo hero as every
            other page — the studio picture behind, softened, text over it. */}
        <section className="cf-pagehero px-5">
          <PageHeroBg image={ENTERPRISE_HERO} />
          <div className="cf-page">
            <div className="max-w-[40rem]">
              <div className="cf-eyebrow">Team plans</div>
              <h1 className="cf-display mt-3">One account for the whole studio.</h1>
              <p className="cf-lead mt-4">
                Shared hours, shared storage, a login for everyone, one bill.
                {fromFee ? ` Plans from ${fromFee} a month${usdView ? "" : ", GST included"}.` : ""}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/signup" className="cf-btn-primary">Sign up your studio</Link>
                <a href="#plans" className="cf-btn-secondary">See plans</a>
              </div>
              <PageByline path="/enterprise" className="mt-4" />
            </div>
          </div>
        </section>

        {/* The four ideas */}
        <section className="cf-section px-5">
          <div className="cf-wide">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {ideas.map((f) => (
                <div key={f.title} className="cf-card cfh-lift">
                  <f.icon aria-hidden className="h-7 w-7 text-blue" strokeWidth={1.6} />
                  <h2 className="mt-4 font-heading text-[18px] leading-6 font-medium text-ink">{f.title}</h2>
                  <p className="mt-2 text-[14.5px] leading-6 text-ink-2">{f.line}</p>
                </div>
              ))}
            </div>

            <div className="mt-14 grid items-center gap-10 lg:grid-cols-2">
              <div className="rounded-[24px] bg-tint-blue p-6 sm:p-8">
                <TeamStorageDiagram />
              </div>
              <div>
                <h2 className="cf-section-title">Everyone works from the same files.</h2>
                <ul className="cf-section-copy mt-3 list-disc space-y-1 pl-5">
                  <li>No copying drives around</li>
                  <li>Open a project, and the whole team sees the latest version</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Plans */}
        <section id="plans" className="cf-section scroll-mt-24 px-5 pt-0">
          <div className="cf-wide">
            <h2 className="cf-section-title">Pick a plan.</h2>
            <p className="cf-section-copy mt-2">Each plan&rsquo;s hours are for one GPU. Pick it under Configure. Paid upfront each month from your team wallet.</p>
            {plans.length === 0 ? (
              /* Figures only ever come from the rate card. If it is unreachable
                 the page says so rather than inventing numbers. */
              <div className="mt-10 rounded-[24px] bg-paper-2 px-6 py-8 sm:px-8">
                <h3 className="font-heading text-[22px] font-medium">Plan prices are briefly unavailable.</h3>
                <p className="cf-section-copy mt-2">Please check back in a few minutes, or sign up and we&rsquo;ll be in touch.</p>
                <Link href="/signup" className="cf-btn-primary mt-6">Sign up</Link>
              </div>
            ) : (
              /* Each card is six rows of ONE shared grid (subgrid), so the name,
                 price, per-hour box, figures and button of every card sit on
                 the same lines whatever each card holds (1 Dec 2026: the
                 quote-only plan has no per-hour box and its rows rode up). */
              <div className={`mt-10 grid grid-cols-1 gap-x-6 gap-y-6 ${GRID_BY_COUNT[plans.length] ?? GRID_FALLBACK}`}>
                {plans.map((raw) => (
                  <PlanCard key={raw.name} raw={raw} adhoc={adhocNumber} storageRate={storageRateNumber} currency={currency} popular={raw.name === popularName} disk={disk} loyalty={loyalty} />
                ))}
              </div>
            )}
            {storageRate ? (
              <p className="mt-8 text-[15px] text-ink-2">
                Need more storage? <span className="font-semibold text-ink">{storageRate}</span> per TB a month, {taxWords(currency)}.
              </p>
            ) : null}
          </div>
        </section>

        {/* FAQ */}
        <section className="cf-section px-5 pt-0">
          <div className="cf-col">
            <h2 className="cf-section-title">Questions</h2>
            <FaqList items={faqs} className="mt-6" />
          </div>
        </section>

        {/* The closing "Bring the whole studio" band went on 1 Dec 2026: every
            plan card ends on Sign up, and the hero carries the same two actions. */}
      </main>
    </div>
  );
}

/**
 * One plan. USD (a visitor outside India): the plan's own dollar fee and
 * extra-hour rate from the rate card (usd_monthly_fee, usd_overage_hourly_rate);
 * the per-included-hour comparison is a rupee figure with no dollar
 * counterpart on the card, so the dollar card leaves it out. A plan without a
 * dollar fee shows "Price on request" rather than a rupee price.
 */
function PlanCard({
  raw,
  adhoc,
  storageRate,
  currency,
  popular,
  disk,
  loyalty,
}: {
  raw: RateCardPlan;
  adhoc: number | null;
  storageRate: number | null;
  currency: Currency;
  /** The one plan that wears "Most popular" (decided by the page). */
  popular: boolean;
  disk: DiskOffer | null;
  loyalty: { bonusGb: number; minPaid: number } | null;
}) {
  const usdView = currency === "USD";
  // Per GPU class (1 Dec 2026): the card shows the cheapest class ("from"),
  // Configure shows every class. Classes without a price in this currency are
  // left out; an older API without classes keeps the previous card.
  const classes = (raw.gpu_classes ?? []).filter((c) =>
    usdView ? c.usd_monthly_fee != null && c.usd_hourly_rate != null : c.monthly_fee != null,
  );
  const low = classes[0] ?? null;
  const fromWord = classes.length > 1 ? "from " : "";
  const usdFee = raw.usd_monthly_fee != null && raw.usd_monthly_fee > 0 ? raw.usd_monthly_fee : null;
  const quote = Boolean(raw.quote_on_request) || (usdView && usdFee == null);
  const presentation = PLAN_PRESENTATION[raw.name] ?? {};
  const storage = raw.included_storage_gb >= 1024 ? `${Math.round(raw.included_storage_gb / 1024)} TB` : `${raw.included_storage_gb} GB`;
  const extraRate = usdView
    ? raw.usd_overage_hourly_rate != null && raw.usd_overage_hourly_rate > 0
      ? formatMoney(raw.usd_overage_hourly_rate, "USD")
      : null
    : raw.overage_hourly_rate_rupees != null
      ? inr(raw.overage_hourly_rate_rupees)
      : null;
  // What an hour inside the allowance actually costs, from the rate card
  // (effective_included_hourly_rupees). The fee alone, without the storage it
  // includes, read as dearer than pay-as-you-go (owner, 11 Oct 2026).
  const effective =
    !usdView && raw.effective_included_hourly_rupees != null ? Math.round(raw.effective_included_hourly_rupees) : null;
  const storageFree = !quote && planStorageIsFree(raw);
  // The fee includes the storage at the published per-TB rate; the hourly
  // figure above is the fee less that (owner, 11 Oct 2026).
  const storageWorth =
    storageRate != null && storageRate > 0 ? Math.round((raw.included_storage_gb / 1024) * storageRate) : null;
  const savePct = effective != null && adhoc != null && adhoc > 0 ? Math.round((1 - effective / adhoc) * 100) : null;
  const note = presentation.dedicated ? "Reserved machine" : null;
  const rows = [
    { label: "Shared cloud storage", value: storage },
    { label: "Team logins", value: String(raw.named_seats) },
    { label: low ? "Hours / month, one GPU" : "Shared hours / month", value: `${Math.round(raw.included_gpu_hours)} hrs` },
    { label: "Extra hours", value: quote ? "On request" : low ? "Plan rate" : extraRate ? `${extraRate} / hr` : "n/a" },
    { label: "Files kept", value: raw.file_retention_days ? `${raw.file_retention_days} days` : "n/a" },
    { label: "Minimum term", value: raw.commitment_months ? `${raw.commitment_months} months` : "1 month" },
  ];
  const dark = popular;
  return (
    <div
      className={`cfh-lift relative row-span-6 grid min-w-0 grid-rows-subgrid gap-y-0 rounded-[24px] p-7 sm:p-8 ${
        dark ? "bg-ink text-white" : "bg-paper-2"
      }`}
    >
      {/* Row 1: the tag and the name. The tag has its own line above the name
          (it sat on top of the name's last letters), in the highlight yellow:
          the one yellow on this page. Every card keeps the line, so names align. */}
      <div>
        <p className="h-7">
          {popular ? (
            <span className="inline-flex h-6 items-center rounded-full bg-hl px-2.5 text-[12px] font-bold tracking-[0.06em] text-hl-ink uppercase">
              Most popular
            </span>
          ) : null}
        </p>
        <p className="mt-2 font-heading text-[19px] font-medium">{raw.name}</p>
      </div>
      {/* Row 2 */}
      <p className={`mt-1 text-[14px] ${dark ? "text-white/65" : "text-ink-2"}`}>{raw.tagline ?? ""}</p>
      {/* Row 3: the price */}
      <p className="mt-4 flex flex-wrap items-end gap-x-2">
        {quote ? (
          <span className="font-heading text-[26px] leading-9 font-medium">Price on request</span>
        ) : (
          <>
            <span className="font-heading text-[36px] leading-none font-medium tabular-nums">
              {low ? <span className="text-[18px] font-normal">{fromWord}</span> : null}
              {low
                ? formatMoney(usdView ? low.usd_monthly_fee! : low.monthly_fee, currency)
                : usdView && usdFee != null
                  ? formatMoney(usdFee, "USD")
                  : inr(raw.monthly_fee_rupees)}
            </span>
            <span className={dark ? "text-white/60" : "text-ink-3"}>/ month</span>
          </>
        )}
      </p>
      {/* Row 4: what an included hour costs, or the reserved-machine note */}
      <div>
        {low && !quote ? (
          <div className={`mt-4 rounded-2xl px-4 py-3 ${dark ? "bg-white/10" : "bg-tint-blue"}`}>
            <p className="font-heading text-[20px] leading-7 font-medium tabular-nums">
              {fromWord}{formatMoney(usdView ? low.usd_hourly_rate! : low.hourly_rate, currency)} per hour
            </p>
            <ul className={`mt-0.5 text-[13px] leading-5 ${dark ? "text-white/70" : "text-ink-2"}`}>
              <li>
                {Math.round(low.discount_percent)}% off pay as you go
                {(usdView ? low.usd_list_hourly : low.list_hourly) != null
                  ? ` (${formatMoney((usdView ? low.usd_list_hourly : low.list_hourly)!, currency)}/hr)`
                  : ""}
              </li>
              <li>
                {`On the ${low.gpu_name.replace(/^NVIDIA\s+/, "").replace(/\s+\d+\s*GB$/, "")}`}
                {classes.length > 1 ? ` · ${classes.length} GPUs to pick from` : ""}
              </li>
              <li>{storage} shared storage included, free</li>
            </ul>
          </div>
        ) : effective != null ? (
          <div className={`mt-4 rounded-2xl px-4 py-3 ${dark ? "bg-white/10" : "bg-tint-blue"}`}>
            <p className="font-heading text-[20px] leading-7 font-medium tabular-nums">
              ≈ {inr(effective)} per hour{savePct != null && savePct > 0 ? ` · ${savePct}% less` : ""}
            </p>
            <ul className={`mt-0.5 text-[13px] leading-5 ${dark ? "text-white/70" : "text-ink-2"}`}>
              <li>
                {storageFree
                  ? `${storage} shared storage included, free`
                  : storageWorth != null
                    ? `After the ${storage} storage included (worth ${inr(storageWorth)})`
                    : `${storage} storage included`}
              </li>
              {adhoc != null ? <li>Pay as you go is {inr(adhoc)}/hr</li> : null}
            </ul>
          </div>
        ) : null}
        {note ? (
          <p className="mt-3">
            <span className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${dark ? "bg-white/15" : "bg-tint-blue text-blue-ink"}`}>{note}</span>
          </p>
        ) : null}
      </div>
      {/* Row 5: the figures */}
      <dl className={`mt-6 space-y-3 border-t pt-6 text-[14px] ${dark ? "border-white/15" : "border-rule"}`}>
        {rows.map((r) => (
          <div key={r.label} className="flex items-baseline justify-between gap-3">
            <dt className={dark ? "text-white/65" : "text-ink-2"}>{r.label}</dt>
            <dd className="shrink-0 font-medium tabular-nums">{r.value}</dd>
          </div>
        ))}
      </dl>
      {/* Row 6 */}
      {low && !quote ? (
        <PlanConfigurator
          plan={raw}
          currency={currency}
          disk={disk}
          loyalty={loyalty}
          storageValue={usdView ? (raw.usd_storage_value ?? null) : (raw.storage_value_rupees ?? null)}
          popular={dark}
        />
      ) : (
        <Link href="/signup" className={`mt-8 w-full self-end ${dark ? "cfh-pill-light" : "cf-btn-primary"}`}>
          Sign up
        </Link>
      )}
    </div>
  );
}
