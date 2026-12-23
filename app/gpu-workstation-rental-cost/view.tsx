import type { Metadata } from "next";
import Link from "next/link";
import type { Currency } from "@/lib/money";
import { formatMoney } from "@/lib/money";
import { PageByline } from "@/components/seo/page-byline";
import { BackgroundGlow } from "@/components/home/background-glow";
import { JsonLd } from "@/components/seo/json-ld";
import { FaqList } from "@/components/ui/faq-list";
import { breadcrumbList, faqPage, OG_IMAGE } from "@/lib/seo";
import { getRateCard, publicGpus, hourlyValue, shortGpuName, cheapestGpu } from "@/lib/rate-card";
import { NODE, replacementCost, replacementCostValue } from "@/lib/node-spec";

/**
 * "What a GPU workstation costs to rent in 2026" (owner, 17 Dec 2026).
 *
 * WHY. Buyers ask "how much does it cost to rent a GPU workstation" and get
 * hourly prices with no context. The useful number is the price per hour you
 * actually USE: a machine you own or a contract you sign is paid for in idle
 * hours too. This page puts our live prices next to that arithmetic so the
 * visitor can see the value for themselves (answer-engine page: short answer
 * first, tables, FAQ).
 *
 * Its sibling /d5-render-vs-local-gpu is the "rent or buy" decision; this one
 * is the price guide. They link to each other and target different questions.
 *
 * RULES. Every price comes from the live rate card in the page's currency
 * (one currency per visitor). The hardware figure comes from lib/node-spec.
 * No provider or competitor is named, no render times, no NVIDIA comparisons.
 * The market section describes how GPU time is sold in general terms only.
 */
export function rentalCostMetadata(): Metadata {
  // No price in the metadata: the same for both currency copies.
  return {
    title: "GPU Workstation Rental Cost in 2026",
    description:
      "What a GPU workstation costs to rent in 2026: live hourly prices, monthly cost at 10 to 160 hours, the price per hour you actually use, and what to ask before you rent.",
    keywords: [
      "GPU workstation rental cost",
      "rent GPU workstation price",
      "cloud workstation price per hour",
      "RTX 5080 rental price",
      "GPU rental cost India",
      "cloud GPU cost per month",
    ],
    alternates: { canonical: "/gpu-workstation-rental-cost" },
    openGraph: {
      images: [OG_IMAGE],
      title: "What a GPU workstation really costs in 2026",
      description:
        "The price on paper is not the price per hour you use. Live prices, monthly examples and the arithmetic behind owning, contracts and per-minute billing.",
      url: "https://www.coreframecloud.com/gpu-workstation-rental-cost",
      type: "article",
    },
  };
}

const PAGE_PATH = "/gpu-workstation-rental-cost";
const LINK = "text-blue underline underline-offset-4";
const HOURS = [10, 40, 80, 160];
/** Hardware is written off over three years here; the page says so. */
const LIFE_MONTHS = 36;

export default async function RentalCostView({ currency }: { currency: Currency }) {
  const card = await getRateCard();
  const usdView = currency === "USD";
  const tax = usdView ? "with no GST" : "including GST";
  const money = (v: number) => formatMoney(Math.round(v), currency);

  const gpus = publicGpus(card)
    .map((g) => ({ name: shortGpuName(g.name), full: g.name, rate: hourlyValue(g, currency, card) }))
    .filter((g): g is { name: string; full: string; rate: number } => g.rate != null)
    .sort((a, b) => a.rate - b.rate);
  const cheapest = cheapestGpu(card);
  const fromRate = cheapest ? hourlyValue(cheapest, currency, card) : null;
  const base = gpus.find((g) => g.full.includes(NODE.gpu)) ?? gpus[gpus.length - 1] ?? null;

  const machine = replacementCost(currency);
  const perMonthOwned = replacementCostValue(currency) / LIFE_MONTHS;
  const breakEven = base ? Math.round(perMonthOwned / base.rate) : null;

  const fromLine = fromRate != null ? `${formatMoney(fromRate, currency)} an hour ${tax}` : null;
  const baseLine = base ? `${formatMoney(base.rate, currency)} an hour` : null;

  const faqs: { q: string; a: string }[] = [
    {
      q: usdView
        ? "How much does it cost to rent a GPU workstation in 2026?"
        : "How much does it cost to rent a GPU workstation in India in 2026?",
      a:
        "On Coreframe Cloud, a ready-to-work Windows workstation with a dedicated NVIDIA RTX GPU " +
        (fromLine ? `starts at ${fromLine}` : "is priced per hour on the live pricing page") +
        (base && baseLine ? `, and the ${base.name} is ${baseLine}` : "") +
        ". It is billed per minute from a prepaid wallet, with no contract and no minimum term. " +
        (base ? `Forty hours a month on the ${base.name} costs ${money(base.rate * 40)}.` : ""),
    },
    {
      q: "Is it cheaper to rent a GPU workstation or buy one?",
      a:
        `A comparable workstation costs about ${machine} to buy. Written off over three years that is about ${money(perMonthOwned)} a month before electricity and repairs, whether it is used or not. ` +
        (breakEven && base
          ? `At ${baseLine} for the ${base.name}, renting costs less up to about ${breakEven} hours a month. Above that, owning is cheaper on hardware cost.`
          : "Renting costs less when the machine would sit idle for much of the month."),
    },
    {
      q: "Why are long GPU contracts cheaper per hour?",
      a: "A seller who is paid for one to five years in advance carries less risk, so the hourly price drops. The buyer pays for every hour of the term, used or idle, and often pays a large part up front. That suits a company that keeps GPUs busy around the clock. For design work that comes in bursts, the idle hours usually cost more than the discount saves.",
    },
    {
      q: "Do I pay while the workstation is idle?",
      a: "Yes, until you end the session, for up to 2 hours. After 2 hours with no stream and almost no GPU or CPU use, we end it for you, with an email 15 minutes before. Preparing the workstation is free.",
    },
    {
      q: "Are there hidden costs?",
      a:
        "The hourly rate covers the GPU, the Windows desktop, the preinstalled software (Blender, D5 Render, Twinmotion and Unreal Engine) and streaming. Licensed applications such as Lumion, Enscape, V-Ray, Revit and SketchUp Pro run on your own licence. " +
        (usdView
          ? "You pay in US dollars with no GST."
          : "Prices include GST, and every top-up gets a GST invoice."),
    },
    {
      q: "What should I ask before renting a GPU workstation?",
      a: "Ask whether there is a minimum term, how much you pay up front, whether setup time is billed, whether the GPU is yours alone, which software is already installed, where your files are stored and for how long, and whether billing is per hour or per minute.",
    },
  ];

  return (
    <div className="relative min-h-screen text-ink">
      <BackgroundGlow />
      <JsonLd data={faqPage(faqs)} />
      <JsonLd data={breadcrumbList([{ name: "GPU workstation rental cost", path: PAGE_PATH }])} />

      <section className="cf-section cf-pagehero px-5">
        <div className="cf-col">
          <p className="cf-eyebrow mb-5">Price guide · 2026</p>
          <h1 className="cf-display">What a GPU workstation really costs in 2026.</h1>
          <p className="cf-lead mt-[22px]">
            The price per hour on paper is not the price per hour you use. Here are our live prices, what they come to
            in a month, and the arithmetic behind owning a machine or signing a contract.
          </p>
          <PageByline path={PAGE_PATH} className="mt-4 opacity-75" />
        </div>
      </section>

      <main className="relative cf-section px-5">
        <div className="cf-col">
          <section>
            <h2 className="cf-section-title">The short answer.</h2>
            <ul className="mt-4 leading-8 text-ink-2 list-disc space-y-1.5 pl-5">
              {fromLine ? (
                <li>
                  A ready-to-work Windows workstation with a dedicated GPU starts at{" "}
                  <strong className="font-semibold text-ink">{fromLine}</strong> on Coreframe Cloud
                  {base && baseLine ? <>, and the {base.name} is {baseLine}</> : null}.
                </li>
              ) : null}
              <li>Billing is per minute from a prepaid wallet. No contract, no minimum term, nothing to sign.</li>
              <li>
                Buying a comparable machine costs about {machine}. That is about {money(perMonthOwned)} a month over three
                years, used or not.
              </li>
              {breakEven && base ? (
                <li>
                  Renting costs less up to about <strong className="font-semibold text-ink">{breakEven} hours a month</strong>{" "}
                  on the {base.name}. Most design work, which comes in bursts around deadlines, stays under that.
                </li>
              ) : null}
            </ul>
          </section>

          {gpus.length ? (
            <section className="mt-14">
              <h2 className="cf-section-title">What a month costs, by hours used.</h2>
              <p className="mt-3 leading-7 text-ink-2">
                Live prices {tax}, multiplied out. You pay only for the minutes you are connected.
              </p>
              <div className="cf-scroll-x mt-6 overflow-x-auto rounded-cf border border-rule bg-paper-2">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-rule">
                      <th className="px-4 py-3 font-semibold text-ink">GPU</th>
                      <th className="px-4 py-3 font-semibold text-ink">Per hour</th>
                      {HOURS.map((h) => (
                        <th key={h} className="px-4 py-3 font-semibold text-ink">
                          {h} h a month
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule">
                    {gpus.map((g) => (
                      <tr key={g.full}>
                        <th scope="row" className="px-4 py-3 font-medium text-ink">{g.name}</th>
                        <td className="px-4 py-3 text-ink">{formatMoney(g.rate, currency)}</td>
                        {HOURS.map((h) => (
                          <td key={h} className="px-4 py-3 text-ink-2">{money(g.rate * h)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-sm leading-6 text-ink-2">
                For scale: 10 hours is a deadline week for a freelancer, 40 hours is about two days a week, 160 hours is a
                full-time month.
              </p>
            </section>
          ) : null}

          {base ? (
            <section className="mt-14">
              <h2 className="cf-section-title">The price per hour you actually use.</h2>
              <p className="mt-3 leading-7 text-ink-2">
                A machine you own costs the same each month whether it renders or sits idle. Divide that by the hours you
                really use it and the picture changes.
              </p>
              <div className="cf-scroll-x mt-6 overflow-x-auto rounded-cf border border-rule bg-paper-2">
                <table className="w-full min-w-[480px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-rule">
                      <th className="px-4 py-3 font-semibold text-ink">Hours used a month</th>
                      <th className="px-4 py-3 font-semibold text-ink">Owned machine, per hour used</th>
                      <th className="px-4 py-3 font-semibold text-ink">Coreframe {base.name}, per hour</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule">
                    {HOURS.map((h) => {
                      const owned = perMonthOwned / h;
                      return (
                        <tr key={h}>
                          <th scope="row" className="px-4 py-3 font-medium text-ink">{h} hours</th>
                          <td className={`px-4 py-3 ${owned > base.rate ? "text-ink" : "text-ink-2"}`}>{money(owned)}</td>
                          <td className={`px-4 py-3 ${owned > base.rate ? "font-semibold text-ink" : "text-ink-2"}`}>
                            {formatMoney(base.rate, currency)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <ul className="mt-3 text-sm leading-6 text-ink-2 list-disc space-y-1 pl-5">
                <li>
                  Owned machine: {machine} written off over {LIFE_MONTHS / 12} years, before electricity, repairs and
                  upgrades. Leaves out tax treatment and resale value, so it is a hardware comparison, not financial advice.
                </li>
                <li>
                  Above about {breakEven} hours a month, owning is cheaper on hardware cost. If you keep a GPU busy most of the
                  working week, buy one. <Link href="/d5-render-vs-local-gpu" className={LINK}>Renting vs buying, both ways</Link>.
                </li>
              </ul>
            </section>
          ) : null}

          <section className="mt-14">
            <h2 className="cf-section-title">How GPU time is sold in 2026.</h2>
            <ul className="mt-4 leading-8 text-ink-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong className="font-semibold text-ink">Long contracts.</strong> Data-centre GPUs for AI companies are
                mostly sold for one to five years, often as whole servers of eight GPUs, with part or all of the money paid
                up front. The longer the term, the lower the hourly price, and you pay for every hour of it.
              </li>
              <li>
                <strong className="font-semibold text-ink">Monthly machines.</strong> A dedicated machine rented by the
                month. Cheaper per hour than on-demand if you use it every day, and you still pay for nights and weekends.
              </li>
              <li>
                <strong className="font-semibold text-ink">Pay as you go.</strong> Billed by the hour or the minute while you
                use it. The hourly price is higher than a long contract, and you pay nothing for the hours you are not
                working.
              </li>
            </ul>
            <p className="mt-4 leading-7 text-ink-2">
              The cheapest hour on paper belongs to whoever can keep the GPU busy around the clock. Design work does not
              look like that: it is heavy the week before a presentation and quiet after it. That is why Coreframe bills
              per minute and asks for no term.
            </p>
          </section>

          <section className="mt-14">
            <h2 className="cf-section-title">What to ask before you rent.</h2>
            <div className="cf-scroll-x mt-6 overflow-x-auto rounded-cf border border-rule bg-paper-2">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead>
                  <tr className="border-b border-rule">
                    <th className="px-4 py-3 font-semibold text-ink">Question</th>
                    <th className="px-4 py-3 font-semibold text-ink">On Coreframe</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {[
                    ["Is there a minimum term?", "No. Use it for ten minutes or all month."],
                    ["How much do I pay up front?", "Only what you top up in your wallet. Minutes are taken from it as you work."],
                    ["Is setup time billed?", "No. Preparing the workstation is free; billing starts when you connect."],
                    ["Is the GPU mine alone?", "Yes. Each workstation has its own dedicated GPU, not a slice of a shared one."],
                    ["Is my software installed?", "Blender, D5 Render, Twinmotion and Unreal Engine are preinstalled. Licensed apps run on your own licence."],
                    ["Where are my files?", "In a Tier II data centre in India, kept for 30 days after your last paid top-up."],
                    ["Do I pay while it is idle?", "Yes, until you end the session, for up to 2 hours. After 2 hours with no stream and almost no GPU or CPU use, we end it for you, with an email 15 minutes before."],
                    [
                      "Do I get an invoice?",
                      usdView ? "Yes, for every top-up, in US dollars." : "Yes, a GST invoice for every top-up.",
                    ],
                  ].map(([q, a]) => (
                    <tr key={q} className="align-top">
                      <th scope="row" className="px-4 py-3 font-medium text-ink-2">{q}</th>
                      <td className="px-4 py-3 text-ink">{a}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-14">
            <h2 className="cf-section-title">For studios and teams.</h2>
            <p className="mt-3 leading-7 text-ink-2">
              Team plans give a shared monthly pool of GPU hours, a login per person and one invoice, so a studio pays for
              the hours its people use, not for a machine on every desk.{" "}
              <Link href="/enterprise" className={LINK}>Team plans</Link>.
            </p>
          </section>

          <section className="mt-14">
            <h2 className="cf-section-title">Questions.</h2>
            <FaqList items={faqs} openFirst heading className="mt-6" />
          </section>

          <section className="mt-14 rounded-cf border border-blue/20 bg-blue/[0.05] p-6">
            <h2 className="cf-section-title">Check the arithmetic on your own project.</h2>
            <p className="mt-3 leading-7 text-ink-2">
              Open the file that ties up your machine on a Coreframe workstation and see what an hour of real work costs.
            </p>
            {/* The home page story is the top of the funnel (owner, 20 Dec 2026). */}
            <Link href="/" data-cf-cta="to_home_gpu_rental_cost" className="cf-btn-primary mt-6">See how it works</Link>
          </section>

          <nav className="mt-14 border-t border-rule pt-8">
            <p className="cf-eyebrow mb-4">Related</p>
            <ul className="space-y-1">
              {[
                ["/pricing", "Pricing for every GPU"],
                ["/d5-render-vs-local-gpu", "Renting vs buying a workstation"],
                ["/virtual-workstation-vs-gpu-server", "Cloud virtual workstation vs a GPU server"],
                ["/cloud-workstation-vs-render-farm", "Cloud workstation vs render farm"],
                ["/tools/render-time", "Render-time and cost calculator"],
                ["/enterprise", "Team plans for design firms"],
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
