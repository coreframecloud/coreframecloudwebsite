import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackgroundGlow } from "@/components/home/background-glow";
import { JsonLd } from "@/components/seo/json-ld";
import { PageByline } from "@/components/seo/page-byline";
import { FaqList } from "@/components/ui/faq-list";
import { StartSmallLine } from "@/components/pricing/start-small-line";
import { breadcrumbList, faqPage, OG_IMAGE, ORG_ID, SITE } from "@/lib/seo";
import { adhocRateHourly, getRateCard, publicGpus, shortGpuName, taxWords } from "@/lib/rate-card";
import { starterHeadline, starterOfferFor } from "@/lib/starter-offer";
import { GUIDES, GUIDES_UPDATED, guideBySlug, spokesOf, type GuideCtx, type GuideLink } from "@/lib/guides";
import type { Currency } from "@/lib/money";

/**
 * A guide: one hub page of the set in lib/guides.ts (owner, 23 Dec 2026).
 * Answer first, then the sections with their spoke links, the questions (with
 * FAQPage schema), every spoke, the other hubs and /pricing. One big CTA.
 * Rendered twice like every priced page: /guides/<slug> (INR) and
 * /usd/guides/<slug> (USD); the only prices are the rate card's.
 */
export function guideStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export function guideMetadata(slug: string): Metadata {
  const g = guideBySlug(slug);
  if (!g) return { title: "Page not found" };
  // No price in the metadata: the same for both currency copies.
  return {
    title: { absolute: `${g.metaTitle} | Coreframe` },
    description: g.description,
    keywords: g.terms,
    alternates: { canonical: `/guides/${g.slug}` },
    openGraph: { images: [OG_IMAGE], title: g.h1, description: g.description, url: `${SITE}/guides/${g.slug}`, type: "article" },
  };
}

const LINK = "text-blue-ink underline decoration-blue/30 underline-offset-4 hover:decoration-blue";

function LinkList({ links, where }: { links: GuideLink[]; where: string }) {
  return (
    <ul className="mt-4 grid gap-x-6 sm:grid-cols-2">
      {links.map((l) => (
        <li key={l.href}>
          <Link href={l.href} data-cf-cta={`guide_${where}`} className={`inline-block py-2.5 text-[15px] leading-6 ${LINK}`}>
            {l.label}&nbsp;<span aria-hidden>&rarr;</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function GuideView({ slug, currency }: { slug: string; currency: Currency }) {
  const g = guideBySlug(slug);
  if (!g) notFound();
  const card = await getRateCard();
  const gpus = publicGpus(card).filter((x) => x.hourly_rate_rupees != null);
  const starter = starterOfferFor(card?.starter_offer, currency);
  const c: GuideCtx = {
    from: adhocRateHourly(card, currency),
    tax: taxWords(currency),
    gpus: gpus.length
      ? gpus.map((x) => `${shortGpuName(x.name)} (${x.vram_gb} GB)`).join(gpus.length === 2 ? " and " : ", ")
      : null,
    warmUp: starter ? starterHeadline(starter, currency) : null,
    usd: currency === "USD",
  };
  const path = `/guides/${g.slug}`;
  const faqs = g.faqs(c);
  const others = GUIDES.filter((x) => x.slug !== g.slug);
  // Every page that names this guide as its hub is linked from it, whether or
  // not a section already does (the link map stays two-way by construction).
  const named = new Set([...g.sections.flatMap((s) => s.links ?? []), ...g.spokes.flatMap((s) => s.links)].map((l) => l.href));
  const missing = spokesOf(g.slug).filter((p) => !named.has(p));

  return (
    <div className="relative min-h-screen text-ink">
      <BackgroundGlow />
      <JsonLd data={faqPage(faqs)} />
      <JsonLd
        data={breadcrumbList([
          { name: "Guides", path: "/guides" },
          { name: g.name, path },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          "@id": `${SITE}${path}#article`,
          headline: g.h1,
          description: g.description,
          url: `${SITE}${path}`,
          inLanguage: "en-IN",
          dateModified: GUIDES_UPDATED,
          datePublished: GUIDES_UPDATED,
          author: { "@id": ORG_ID },
          publisher: { "@id": ORG_ID },
          about: g.terms.slice(0, 6),
        }}
      />

      <main className="relative px-5 pt-10 pb-16 sm:pt-14">
        <div className="cf-col">
          <nav aria-label="Breadcrumb" className="text-[13px] text-ink-2">
            <Link href="/guides" className="inline-flex min-h-11 items-center underline underline-offset-4">
              Guides
            </Link>
          </nav>
          <p className="cf-eyebrow mt-2 mb-4">{g.eyebrow}</p>
          <h1 className="font-heading text-[30px] leading-[1.12] font-medium tracking-[-0.02em] text-ink sm:text-[44px]">{g.h1}</h1>
          {/* The answer, first: one paragraph an answer engine can lift whole. */}
          <p className="mt-5 text-[17px] leading-8 text-ink sm:text-[18px]" data-cf-answer>
            {g.answer(c)}
          </p>
          <PageByline path={path} updated={GUIDES_UPDATED} className="mt-4 text-ink-2" />

          <div className="mt-7">
            <Link href="/pricing" data-cf-cta={`guide_${g.slug}_pricing`} className="cf-btn-primary">
              See prices and plans
            </Link>
            <StartSmallLine offer={starter} currency={currency} location={`guide_${g.slug}`} className="mt-3" />
          </div>

          <section className="mt-12" aria-labelledby="short-answer">
            <h2 id="short-answer" className="cf-section-title">The short answer</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 leading-7 text-ink-2">
              {g.points(c).map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </section>

          {g.sections.map((s, i) => (
            <section key={s.h} className="mt-12" aria-labelledby={`s${i}`}>
              <h2 id={`s${i}`} className="cf-section-title">{s.h}</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 leading-7 text-ink-2">
                {s.body(c).map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              {s.links?.length ? <LinkList links={s.links} where={`${g.slug}_section`} /> : null}
            </section>
          ))}

          <section className="mt-12" aria-labelledby="questions">
            <h2 id="questions" className="cf-section-title">Questions</h2>
            <FaqList items={faqs} openFirst heading className="mt-6" />
          </section>

          {g.spokes.map((grp) => (
            <section key={grp.group} className="mt-12">
              <h2 className="cf-section-title">{grp.group}</h2>
              <LinkList links={grp.links} where={`${g.slug}_spoke`} />
            </section>
          ))}

          {missing.length ? (
            <section className="mt-12">
              <h2 className="cf-section-title">More on this</h2>
              <LinkList links={missing.map((href) => ({ href, label: SPOKE_LABELS[href] ?? href }))} where={`${g.slug}_more`} />
            </section>
          ) : null}

          <nav className="mt-14 border-t border-rule pt-8" aria-label="Other guides">
            <p className="cf-eyebrow mb-2">Other guides</p>
            <LinkList
              links={[...others.map((x) => ({ href: `/guides/${x.slug}`, label: x.name })), { href: "/gpu-workstation-rental-cost", label: "What it costs to rent" }, { href: "/pricing", label: "Pricing" }]}
              where={`${g.slug}_hub`}
            />
          </nav>
        </div>
      </main>
    </div>
  );
}

/** Labels for spokes a guide links only through "More on this". */
const SPOKE_LABELS: Record<string, string> = {
  "/compute-nodes": "Workstation specs",
  "/how-to-use": "How to use Coreframe",
  "/apps": "Preinstalled software",
  "/solutions": "GPU workstations and storage for studios",
  "/enterprise": "Team plans for studios and firms",
  "/rtx-a4000-vs-rtx-a5000": "RTX A4000 vs RTX A5000",
  "/d5-render-vs-local-gpu": "Renting a workstation vs buying one",
  "/tools/render-time": "Render time calculator",
  "/vram-for-architectural-rendering": "Is 8 GB of VRAM enough?",
};
