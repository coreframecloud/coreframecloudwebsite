import type { Metadata } from "next";
import Link from "next/link";
import { Check, ChevronDown } from "lucide-react";
import { ViewContent } from "@/components/analytics/view-content";
import { JsonLd } from "@/components/seo/json-ld";
import { PageByline } from "@/components/seo/page-byline";
import { ExplainerVideo } from "@/components/video/explainer-video";
import { WarmUpBar } from "@/components/warm-up/warm-up-bar";
import { WarmUpStart } from "@/components/warm-up/warm-up-start";
import { breadcrumbList } from "@/lib/seo";
import { getRateCard } from "@/lib/rate-card";
import { ABROAD_LINE, formatMoney, USD_PAY_LINE, type Currency } from "@/lib/money";
import { keepLine, packOfferFor, PACK_NAME } from "@/lib/project-pack";
import {
  starterHeadline,
  starterLimitedLine,
  withArticle,
  starterOfferFor,
  WARM_UP_NAME,
  WARM_UP_PAGE_PATH,
} from "@/lib/starter-offer";

/**
 * /warm-up (owner, 27 Dec 2026: "so that one can start the warm-up package with
 * full confidence and full information"). Every number comes from the rate
 * card's starter_offer block (and The Side Project's for the keep price, the
 * same 350 GB disk), in the page's one currency. The API's own terms are shown
 * word for word as the small print.
 */
export async function warmUpMetadata(currency: Currency): Promise<Metadata> {
  const card = await getRateCard();
  const o = starterOfferFor(card?.starter_offer, currency);
  const line = o ? starterHeadline(o, currency) : "a short paid trial on an RTX GPU workstation";
  return {
    // Copy review (owner, 28 Dec 2026): the title carries the live offer, not a generic line.
    title: { absolute: `${WARM_UP_NAME}: ${line} | Coreframe` },
    description: `${WARM_UP_NAME}: ${line}${currency === "USD" ? "" : ", GST included"}. What you get, how to start, and what happens to your disk and files after.`,
    alternates: { canonical: WARM_UP_PAGE_PATH },
  };
}

const PREINSTALLED = ["Blender", "D5 Render", "Twinmotion", "Unreal Engine 5.8"];

function Tick({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <li className="flex gap-3">
      <Check size={18} strokeWidth={2.6} className={`mt-1 shrink-0 ${dark ? "text-[#86efac]" : "text-emerald-600"}`} />
      <span>{children}</span>
    </li>
  );
}


export default async function WarmUpView({ currency }: { currency: Currency }) {
  const card = await getRateCard();
  const o = starterOfferFor(card?.starter_offer, currency);
  if (!o || o.on_sale === false) {
    // Off sale, or the rate card could not be read: say so plainly rather than a 404 (ISR would cache it).
    return (
      <main className="px-5 pt-12 pb-24 text-ink">
        <div className="mx-auto w-full max-w-[880px]">
          <h1 className="cf-head text-[28px] sm:text-[34px]">{WARM_UP_NAME}</h1>
          <p className="mt-3 text-[16px] leading-7 text-ink-2">
            {WARM_UP_NAME} is not on sale right now. Every GPU is still available by the minute from your wallet.{" "}
            <Link href="/pricing" className="font-medium text-ink underline underline-offset-4">See pricing</Link>
          </p>
        </div>
      </main>
    );
  }
  const pack = packOfferFor(card?.project_pack, currency);
  const disk = o.disk_included && o.disk_gb ? o.disk_gb : null;
  // Keep my disk costs what The Side Project's disk of the same size costs.
  const keep = disk && pack && pack.disk_gb === disk && pack.keep_price > 0 ? keepLine(pack, currency) : null;
  const taxLine = currency === "USD" ? `One payment. ${USD_PAY_LINE}` : "One payment, GST included.";
  const price = formatMoney(o.price, currency);

  return (
    <main className="pb-32 text-ink lg:pb-20">
      <ViewContent name={WARM_UP_NAME} category="offer" />
      <JsonLd data={breadcrumbList([{ name: WARM_UP_NAME, path: WARM_UP_PAGE_PATH }])} />

      {/* Owner 29 Dec 2026: "impactful, very crisp and clear of the offer, and land them into our platform.
          Not any more information." The ads land here: the offer, one button, three steps, the button again.
          Everything else sits in one closed row at the end, so the terms are there for anyone who looks. */}
      <section className="px-5 pt-6 sm:pt-10" data-cf-section="hero">
        <div className="relative mx-auto w-full max-w-[880px] overflow-hidden rounded-[28px] bg-deep p-6 text-white shadow-[0_30px_60px_-30px_rgba(15,23,42,0.7)] sm:p-10">
          <div aria-hidden className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-gradient-to-br from-[#38bdf8] via-[#4f46e5] to-[#d946ef] opacity-40 blur-3xl" />
          <div className="relative">
            <p className="inline-flex rounded-full bg-[#fcd34d] px-3 py-1 text-[12.5px] font-semibold text-ink">{starterLimitedLine(o)}</p>
            <h1 className="mt-4 cf-head text-[clamp(32px,5vw,52px)] leading-[1.08]">{WARM_UP_NAME}</h1>
            <p className="mt-3 max-w-[34rem] text-[17px] leading-[1.5] text-white/90 sm:text-[19px]">
              Open your own file on {withArticle(o.gpu_name)}. <span className="cf-hl-marker">Software ready, nothing to install.</span>
            </p>
            <ul className="mt-5 space-y-2 text-[15px] leading-6 text-white/90 sm:text-[16px]">
              <Tick dark>{o.minutes} minutes on the {o.gpu_name}</Tick>
              {disk ? <Tick dark>Your own {disk} GB disk for {o.days} days</Tick> : null}
              <Tick dark>Blender, D5, Twinmotion and Unreal ready</Tick>
            </ul>
            <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-4">
              <div>
                <p className="flex items-baseline gap-2">
                  <span className="font-heading text-5xl font-bold tabular-nums">{price}</span>
                  {o.list_value && o.list_value > o.price ? (
                    <s className="text-[17px] tabular-nums text-white/55">{formatMoney(o.list_value, currency)}</s>
                  ) : null}
                </p>
                <p className="mt-1 text-[13.5px] text-white/70">{taxLine} Nothing renews.</p>
              </div>
              <div id="cf-hero-cta">
                <WarmUpStart location="warm_up_hero" dark />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="how-to-start" className="px-5 pt-10 sm:pt-14">
        <div className="mx-auto w-full max-w-[880px]">
          <h2 id="how-to-start" className="font-heading text-[22px] leading-[1.2] font-medium tracking-[-0.01em] text-ink sm:text-[28px]">
            Start in 3 steps
          </h2>
          <ol className="mt-5 grid gap-3 sm:grid-cols-3 sm:gap-4">
            {[
              `Sign up and pay ${price}`,
              "Install Coreframe Connect",
              `Start the ${o.gpu_name} and open your file`,
            ].map((t, i) => (
              <li key={t} className="flex items-center gap-3 rounded-2xl border border-rule bg-white px-4 py-3.5 text-[15.5px] leading-[1.35] font-semibold text-ink sm:flex-col sm:items-start sm:gap-3 sm:p-5">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-[14px] text-white tabular-nums">{i + 1}</span>
                {t}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Owner 29 Dec 2026: Bala's walkthrough, with the buy bar pinned below it. */}
      <section aria-labelledby="watch" className="px-5 pt-10 sm:pt-14">
        <div className="mx-auto w-full max-w-[880px]">
          <h2 id="watch" className="font-heading text-[22px] leading-[1.2] font-medium tracking-[-0.01em] text-ink sm:text-[28px]">
            See it start to finish
          </h2>
          <div className="mt-5 rounded-[28px] bg-blue-soft px-4 py-6 sm:py-8">
            <ExplainerVideo video="first" currency={currency} where="warm_up_page" preload="metadata" widthClass="max-w-[440px]" fitPhone />
          </div>
        </div>
      </section>

      {/* Phones and tablets have the pinned bar instead of this card. */}
      <section className="hidden px-5 pt-14 lg:block">
        <div className="mx-auto flex w-full max-w-[880px] flex-col items-start gap-4 rounded-[28px] border border-rule bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="font-heading text-[20px] font-medium text-ink sm:text-[24px]">{WARM_UP_NAME}: {price}</p>
            <p className="mt-1 text-[14.5px] text-ink-2">{o.minutes} minutes on {withArticle(o.gpu_name)}. {taxLine}</p>
          </div>
          <div id="cf-end-cta">
            <WarmUpStart location="warm_up_footer" />
          </div>
        </div>
      </section>

      <section aria-labelledby="details" className="px-5 pt-10">
        <details className="group mx-auto w-full max-w-[880px] border-y border-rule">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
            <h2 id="details" className="text-[15px] font-medium text-ink-2">Full details and terms</h2>
            <ChevronDown size={20} aria-hidden className="shrink-0 text-ink-2 transition-transform duration-200 group-open:rotate-180" />
          </summary>
          <div className="space-y-5 pb-6 text-[14.5px] leading-[1.6] text-ink-2">
            <p>
              A full Windows workstation of your own. Use the minutes within {o.days} days, in as many sessions as you like; unused minutes expire.
              {disk ? ` Apps you install and files you save stay on your ${disk} GB disk between sessions.` : ""}
              {o.storage_gb ? ` ${o.storage_gb} GB on your N: drive for files you move with the Connect app.` : ""}
            </p>
            <p>
              Software ready to open: {PREINSTALLED.join(", ")}.
              {disk ? " Adobe Premiere Pro and After Effects are installed too: sign in with your own Adobe account." : ""} Other
              software runs on your own licence, and you are an administrator.{" "}
              <Link href="/help/software-licences" className="font-medium text-ink underline underline-offset-4">About licences</Link>
            </p>
            <p>Up to 1 Gbps internet on the workstation. All infrastructure and your data stay in India. {ABROAD_LINE}</p>
            {disk ? (
              <p>
                After {o.days} days, keep your setup: buy {PACK_NAME}
                {pack ? ` (${formatMoney(pack.price, currency)})` : ""}, or top up and press Keep my disk{keep ? ` (${keep})` : ""}. Otherwise the disk and everything on it is deleted on day {o.days}; we email you first.{" "}
                <Link href="/pricing#project-pack" className="font-medium text-ink underline underline-offset-4">See {PACK_NAME}</Link>
              </p>
            ) : null}
            {o.storage_gb ? (
              <p>
                Files on your N: drive are kept{o.files_keep_days ? ` for ${o.files_keep_days} days after the Warm-up ends` : " while the Warm-up lasts"}. Save renders to N: or your disk, not the workstation desktop.
              </p>
            ) : null}
            {o.terms.length ? (
              <ul className="list-disc space-y-1.5 pl-5">
                {o.terms.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            ) : null}
            <PageByline path={WARM_UP_PAGE_PATH} />
          </div>
        </details>
      </section>
      <WarmUpBar price={price} detail={`${o.minutes} min · ${o.gpu_name}`} />
    </main>
  );
}
