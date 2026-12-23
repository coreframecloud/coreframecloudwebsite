import type { Metadata } from "next";
import Link from "next/link";
import { BackgroundGlow } from "@/components/home/background-glow";
import { JsonLd } from "@/components/seo/json-ld";
import { PageByline } from "@/components/seo/page-byline";
import { breadcrumbList, OG_IMAGE, SITE } from "@/lib/seo";
import { GUIDES, GUIDES_UPDATED } from "@/lib/guides";

/**
 * /guides: the index of the hub pages (lib/guides.ts). No prices on it, so
 * both currency copies render the same page.
 */
export const guidesIndexMetadata: Metadata = {
  title: { absolute: "Guides to Cloud GPU Workstations, by Industry | Coreframe" },
  description:
    "Answers for architects, 3D artists, editors, CAD users, students and colleges: what a cloud GPU workstation is, what runs on it, what it costs and where to start.",
  alternates: { canonical: "/guides" },
  openGraph: { images: [OG_IMAGE], title: "Guides to cloud GPU workstations", url: `${SITE}/guides`, type: "website" },
};

export default function GuidesIndexView() {
  return (
    <div className="relative min-h-screen text-ink">
      <BackgroundGlow />
      <JsonLd data={breadcrumbList([{ name: "Guides", path: "/guides" }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Coreframe Cloud guides",
          itemListElement: GUIDES.map((g, i) => ({ "@type": "ListItem", position: i + 1, name: g.h1, url: `${SITE}/guides/${g.slug}` })),
        }}
      />
      <main className="relative px-5 pt-10 pb-16 sm:pt-14">
        <div className="cf-col">
          <p className="cf-eyebrow mb-4">Guides</p>
          <h1 className="font-heading text-[30px] leading-[1.12] font-medium tracking-[-0.02em] text-ink sm:text-[44px]">
            Guides to cloud GPU workstations
          </h1>
          <p className="mt-5 text-[17px] leading-8 text-ink">
            One guide per kind of work. Each answers the common questions first, then points to the page for your software, the
            costs and the next step.
          </p>
          <PageByline path="/guides" updated={GUIDES_UPDATED} className="mt-4 text-ink-2" />
          <ul className="mt-8 divide-y divide-rule border-y border-rule">
            {GUIDES.map((g) => (
              <li key={g.slug}>
                <Link href={`/guides/${g.slug}`} data-cf-cta="guides_index" className="group block py-5">
                  <h2 className="text-[19px] leading-7 font-semibold text-ink group-hover:underline">{g.name}</h2>
                  <p className="mt-1 text-[15px] leading-7 text-ink-2">{g.description}</p>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/pricing" data-cf-cta="guides_index_pricing" className="cf-btn-primary mt-8">
            See prices and plans
          </Link>
        </div>
      </main>
    </div>
  );
}
