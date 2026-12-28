import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { ViewContent } from "@/components/analytics/view-content";
import { JsonLd } from "@/components/seo/json-ld";
import { PageByline } from "@/components/seo/page-byline";
import { WarmUpStart } from "@/components/warm-up/warm-up-start";
import { breadcrumbList } from "@/lib/seo";
import { getRateCard } from "@/lib/rate-card";
import { ABROAD_LINE, formatMoney, USD_PAY_LINE, type Currency } from "@/lib/money";
import { keepLine, packOfferFor, PACK_NAME } from "@/lib/project-pack";
import {
  starterHeadline,
  warmUpSubline,
  starterLimitedLine,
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

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="px-5 pt-12 sm:pt-16">
      <div className="mx-auto w-full max-w-[880px]">
        <h2 id={id} className="font-heading text-[22px] leading-[1.2] font-medium tracking-[-0.01em] text-ink sm:text-[28px]">
          {title}
        </h2>
        <div className="mt-4 text-[15.5px] leading-[1.65] text-ink-2 sm:text-[16.5px]">{children}</div>
      </div>
    </section>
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
          <h1 className="font-heading text-[28px] font-medium sm:text-[34px]">{WARM_UP_NAME}</h1>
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
    <main className="pb-20 text-ink">
      <ViewContent name={WARM_UP_NAME} category="offer" />
      <JsonLd data={breadcrumbList([{ name: WARM_UP_NAME, path: WARM_UP_PAGE_PATH }])} />

      {/* Hero: the offer in one line, the price, one button. */}
      <section className="px-5 pt-6 sm:pt-10" data-cf-section="hero">
        <div className="relative mx-auto w-full max-w-[880px] overflow-hidden rounded-[28px] bg-ink p-6 text-white shadow-[0_30px_60px_-30px_rgba(15,23,42,0.7)] sm:p-10">
          <div aria-hidden className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-gradient-to-br from-[#38bdf8] via-[#4f46e5] to-[#d946ef] opacity-40 blur-3xl" />
          <div className="relative">
            <p className="inline-flex rounded-full bg-[#fcd34d] px-3 py-1 text-[12.5px] font-semibold text-ink">{starterLimitedLine(o)}</p>
            <h1 className="mt-4 font-display text-[clamp(30px,5vw,52px)] leading-[1.08] font-bold">{WARM_UP_NAME}</h1>
            <p className="mt-3 max-w-[38rem] text-[17px] leading-[1.5] text-white/90 sm:text-[19px]">
              {starterHeadline(o, currency)}. Open your own Blender, D5 or Twinmotion file
              {disk ? `, keep what you install on your own disk for ${o.days} days,` : ","} and decide after.
            </p>
            <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-4">
              <div>
                <p className="flex items-baseline gap-2">
                  <span className="font-display text-5xl font-bold tabular-nums">{price}</span>
                  {o.list_value && o.list_value > o.price ? (
                    <s className="text-[17px] tabular-nums text-white/55">{formatMoney(o.list_value, currency)}</s>
                  ) : null}
                </p>
                <p className="mt-1 text-[13.5px] text-white/70">{taxLine} Nothing renews.</p>
              </div>
              <WarmUpStart location="warm_up_hero" dark />
            </div>
          </div>
        </div>
        <div className="mx-auto mt-3 w-full max-w-[880px] text-[13px] text-ink-2">
          <PageByline path={WARM_UP_PAGE_PATH} />
        </div>
      </section>

      <Section id="what-you-get" title="What you get">
        <ul className="space-y-2.5">
          <Tick>
            <strong className="font-semibold text-ink">{o.minutes} minutes on the {o.gpu_name}</strong>, a full Windows workstation of your own with Blender, D5, Twinmotion and Unreal already on it. Use them within {o.days} days of buying, in as many sessions as you like. Unused minutes expire.
          </Tick>
          {disk ? (
            <Tick>
              <strong className="font-semibold text-ink">Your own {disk} GB disk</strong> for the same {o.days} days. Apps you install and files you save stay on it between sessions, so you set up once, and you keep that setup if you upgrade.
            </Tick>
          ) : null}
          {o.storage_gb ? (
            <Tick>
              <strong className="font-semibold text-ink">{o.storage_gb} GB on your N: drive (file space)</strong>, for project files you upload and download with the Connect app.
            </Tick>
          ) : null}
          <Tick>
            <strong className="font-semibold text-ink">Software ready to open:</strong> {PREINSTALLED.join(", ")}.
            {disk ? " Adobe Premiere Pro and After Effects are installed too: sign in with your own Adobe account." : ""}
          </Tick>
          <Tick>
            Up to 1 Gbps internet on the workstation, so big downloads and assets come in fast.
            {disk ? ` Asset packs you download stay on your disk for the ${o.days} days.` : ""} All infrastructure and your data stay in India.{" "}
            {ABROAD_LINE}
          </Tick>
        </ul>
      </Section>

      <Section id="how-to-start" title="Start in 3 steps">
        <ol className="space-y-4">
          {[
            ["Sign up and pay " + price, "Sign up with email, enter the WhatsApp code sent to your mobile (any country code), and pay once. No ID documents. The minutes are on your account straight away."],
            ["Install Coreframe Connect", "The small app for Windows or Mac that connects you to the workstation. It also moves files to and from your N: drive."],
            ["Start a session", `Pick the ${o.gpu_name}, press Start, and the Windows desktop opens on your screen. Open your file and work.`],
          ].map(([t, d], i) => (
            <li key={t} className="flex gap-4">
              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-[14px] font-semibold text-white tabular-nums">{i + 1}</span>
              <span>
                <strong className="block font-semibold text-ink">{t}</strong>
                {d}
              </span>
            </li>
          ))}
        </ol>
      </Section>

      {disk ? (
        <Section id="after-day" title={`After ${o.days} days: upgrade and keep your disk`}>
          <p>
            Everything you install and save during the Warm-up stays on your disk. Upgrade before day {o.days} and you carry on exactly where you left off:
          </p>
          <ul className="mt-3 space-y-2.5">
            <Tick>
              <strong className="font-semibold text-ink">Buy {PACK_NAME}</strong>
              {pack ? ` (${formatMoney(pack.price, currency)})` : ""}. It takes over your setup as it is, with more GPU hours.{" "}
              <Link href="/pricing#project-pack" className="font-medium text-ink underline underline-offset-4">See {PACK_NAME}</Link>
            </Tick>
            <Tick>
              <strong className="font-semibold text-ink">Top up your wallet and press Keep my disk</strong> in My Activity{keep ? `: ${keep}` : ""}.
            </Tick>
          </ul>
          <p className="mt-4 rounded-2xl border border-rule bg-white px-4 py-3 text-ink">
            If you don&apos;t upgrade, your disk and everything on it is deleted on day {o.days}. We email you before that happens.
          </p>
        </Section>
      ) : null}

      {o.storage_gb ? (
        <Section id="your-files" title="Your files">
          <p>
            Files on your N: drive are kept
            {o.files_keep_days ? ` for ${o.files_keep_days} days after the Warm-up ends` : " while the Warm-up lasts"}, so you have time to download them. Top up and they stay, and your N: drive grows. Files saved only on the workstation&apos;s own desktop are not on N:, so save renders to your N: drive or your disk.
          </p>
        </Section>
      ) : null}

      <Section id="before-you-start" title="Good to know before you start">
        <ul className="space-y-2.5">
          <Tick>
            <strong className="font-semibold text-ink">Your internet:</strong> the desktop is streamed to you like a video call, so a steady connection matters more than a fast one. Your files and the rendering stay on the workstation.
          </Tick>
          <Tick>
            <strong className="font-semibold text-ink">Your licences:</strong> Blender needs none. For Unreal Engine, Twinmotion and D5 Render you sign in with your own Epic Games or D5 account. Other software runs on your own licence, and you are an administrator, so you can install it.
            {disk ? ` Lumion and Enscape can be installed with your own licence, and the install stays on your disk for the ${o.days} days.` : " Lumion and Enscape can be installed with your own licence."}{" "}
            <Link href="/help/software-licences" className="font-medium text-ink underline underline-offset-4">About licences</Link>
          </Tick>
          <Tick>
            <strong className="font-semibold text-ink">After it:</strong> your first wallet top-up still gets {o.first_topup_bonus_text || "the first top-up bonus"}, and opens every GPU.
          </Tick>
        </ul>
      </Section>

      {o.terms.length ? (
        <Section id="terms" title="The small print">
          <ul className="list-disc space-y-1.5 pl-5 text-[14.5px]">
            {o.terms.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Section>
      ) : null}

      <section className="px-5 pt-14">
        <div className="mx-auto flex w-full max-w-[880px] flex-col items-start gap-4 rounded-[28px] border border-rule bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="font-heading text-[20px] font-medium text-ink sm:text-[24px]">{WARM_UP_NAME}: {price}</p>
            <p className="mt-1 text-[14.5px] text-ink-2">{warmUpSubline(o)} {taxLine}</p>
          </div>
          <WarmUpStart location="warm_up_footer" />
        </div>
      </section>
    </main>
  );
}
