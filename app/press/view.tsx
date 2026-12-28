import type { Metadata } from "next";
import { ExplainerVideo } from "@/components/video/explainer-video";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbList, OG_IMAGE } from "@/lib/seo";
import { COMPANY } from "@/lib/company";
import type { Currency } from "@/lib/money";

/**
 * /press, the media kit (owner, 2 Dec 2026): the page linked from founder
 * outreach to writers and journalists. Both explainer reels, the facts we
 * already publish elsewhere, logos, and how to reach the founder.
 *
 * No prices in the copy (the "how" reel carries the visitor's own currency),
 * so the INR and USD copies differ only in the reel. Hosting line is the
 * owner-approved one: a Tier II data centre in India, never a provider or city.
 */
const PATH = "/press";

export const pressMetadata: Metadata = {
  title: { absolute: "Press and Media Kit | Coreframe Cloud" },
  description:
    "Coreframe Cloud media kit: what we do, two short videos, company facts, logos, and how to reach our founder for interviews or a test account.",
  alternates: { canonical: PATH },
  openGraph: {
    images: [OG_IMAGE],
    title: "Coreframe Cloud press and media kit",
    description: "Cloud Windows workstations with NVIDIA RTX GPUs, built in Bengaluru. Videos, facts, logos and founder contact.",
    url: `https://www.coreframecloud.com${PATH}`,
    type: "website",
  },
};

const WHAT = [
  "A full Windows workstation with a dedicated NVIDIA RTX GPU",
  "Streamed to the laptop or PC people already own",
  "Blender, Unreal Engine, Twinmotion and D5 Render installed",
  "Billed per minute from a prepaid wallet, no contract",
];

const FACTS: { k: string; v: string }[] = [
  { k: "Company", v: COMPANY.displayName },
  { k: "Founded", v: "2026, Bengaluru, India" },
  { k: "Founder", v: "Sowjanya Pandala, Founder & CEO" },
  { k: "GPUs", v: "NVIDIA RTX 5070 12 GB and RTX 5080 16 GB, one GPU per user" },
  { k: "Hosting", v: "Tier II data centre in India; data stays in India" },
  { k: "Used by", v: "Architects, interior designers, 3D artists, studios and colleges" },
  { k: "App", v: "Coreframe Cloud Connect, signed, for Windows and macOS" },
];

const LOGOS = [
  { label: "Logo for light backgrounds (SVG)", href: "/brand/coreframe-logo-dark.svg" },
  { label: "Logo for light backgrounds (PNG)", href: "/brand/coreframe-logo-dark.png" },
  { label: "Logo for dark backgrounds (SVG)", href: "/brand/coreframe-logo-light.svg" },
  { label: "Logo for dark backgrounds (PNG)", href: "/brand/coreframe-logo-light.png" },
];

export default function PressView({ currency }: { currency: Currency }) {
  return (
    <div className="relative min-h-screen bg-paper text-ink">
      <JsonLd data={breadcrumbList([{ name: "Press and media kit", path: PATH }])} />
      <main className="relative">
        <section className="cf-pagehero px-5">
          <div className="cf-page grid items-center gap-10 xl:grid-cols-[minmax(0,1fr)_auto] xl:gap-14">
            <div className="min-w-0 max-w-[36rem]">
              <div className="cf-eyebrow">Press and media kit</div>
              <h1 className="cf-display mt-3 xl:text-[48px]">Coreframe Cloud, in two minutes.</h1>
              <ul className="cf-lead mt-5 list-disc space-y-1.5 pl-5">
                {WHAT.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={`mailto:${COMPANY.salesEmail}?subject=Press%20enquiry`} className="cf-btn-primary" data-cf-cta="press_contact_hero">
                  Contact our founder
                </a>
                <a href="#facts" className="cf-btn-secondary">Company facts</a>
              </div>
            </div>
            <div className="grid grid-cols-1 justify-items-center gap-8 sm:grid-cols-2 sm:gap-5">
              <ExplainerVideo
                video="how"
                currency={currency}
                where="press_hero"
                caption="Who Coreframe is for · 30 sec"
                widthClass="max-w-[300px] sm:w-[300px]"
              />
              <ExplainerVideo
                video="faq"
                where="press_hero"
                autoPlay={false}
                caption="Set up in 6 steps · 1 min"
                widthClass="max-w-[300px] sm:w-[300px]"
              />
            </div>
          </div>
        </section>

        <section className="cf-section px-5" aria-labelledby="facts">
          <div className="cf-wide">
            <h2 id="facts" className="cf-section-title scroll-mt-24">Company facts.</h2>
            <dl className="mt-8 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
              {FACTS.map((f) => (
                <div key={f.k} className="border-t border-rule pt-4">
                  <dt className="text-[13px] font-semibold tracking-[0.06em] text-ink-3 uppercase">{f.k}</dt>
                  <dd className="mt-1 text-[16px] leading-6 text-ink">{f.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* NASA India listed us on its Collaborations page, 21 Dec 2026 (owner, 25 Dec 2026). */}
        <section className="cf-section px-5 pb-0" aria-labelledby="partnerships">
          <div className="cf-wide">
            <h2 id="partnerships" className="cf-section-title scroll-mt-24">Partnerships.</h2>
            <div className="mt-8 border-t border-rule pt-4">
              <p className="text-[16px] leading-6 font-semibold text-ink">
                Official Cloud Workstation Partner, NASA India 72 Hour Design Trophy (2026)
              </p>
              <p className="mt-1 text-[15px] leading-6 text-ink-2">
                NASA India is the National Association of Students of Architecture.{" "}
                <a
                  href="https://www.nasaindia.co/Index/Collaborations"
                  target="_blank"
                  rel="noopener"
                  className="text-ink underline decoration-rule underline-offset-4 transition hover:decoration-ink"
                >
                  See NASA India&rsquo;s collaborations page
                </a>
              </p>
            </div>
          </div>
        </section>

        <section className="cf-section px-5" aria-labelledby="writers">
          <div className="cf-wide grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="cf-card">
              <h2 id="writers" className="font-heading text-[22px] leading-7 font-medium text-ink">For writers and reviewers</h2>
              <ul className="mt-4 list-disc space-y-1.5 pl-5 text-[15px] leading-6 text-ink-2">
                <li>Free test hours to try it yourself</li>
                <li>Interviews with our founder</li>
                <li>Anonymised usage trends on request</li>
              </ul>
              <p className="mt-5">
                <a href={`mailto:${COMPANY.email}?subject=Test%20account%20for%20a%20review`} className="cf-btn-secondary" data-cf-cta="press_test_account">
                  Ask for a test account
                </a>
              </p>
            </div>
            <div className="cf-card">
              <h2 className="font-heading text-[22px] leading-7 font-medium text-ink">Logos</h2>
              <ul className="mt-4 space-y-2 text-[15px] leading-6">
                {LOGOS.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} download className="text-ink underline decoration-rule underline-offset-4 transition hover:decoration-ink">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[13px] text-ink-3">Please use the logo file as is. Don&rsquo;t retype the name in another font.</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
