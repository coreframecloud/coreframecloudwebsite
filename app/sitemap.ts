import type { MetadataRoute } from "next";
import { SOFTWARE_PAGES } from "@/lib/software-pages";
import { GUIDES, GUIDES_UPDATED } from "@/lib/guides";
import { publishedPosts } from "@/lib/blog";
import { PAGE_UPDATED as UPDATED } from "@/lib/page-dates";

/**
 * Canonical host is www: the apex 308-redirects to it. Listing apex URLs here
 * meant every entry in the sitemap was a redirect — crawlers follow them, but
 * it spends crawl budget on hops and gives search engines two candidate URLs
 * per page to reconcile. Point straight at the destination.
 */
const BASE = "https://www.coreframecloud.com";

/** Fallback for a software page with no lastUpdated of its own. */
const SOFTWARE_DEFAULT = "2026-10-22";

function lm(path: string): Date {
  const d = UPDATED[path];
  if (!d) throw new Error(`sitemap: no content date for ${path}; add it to UPDATED`);
  // UTC midnight, so the sitemap prints the same calendar day (2026-10-18T00:00:00.000Z).
  return new Date(`${d}T00:00:00Z`);
}

/** "18 October 2026" (a software page's visible lastUpdated) or ISO -> Date. */
function parseDay(v: string | undefined, fallback: string): Date {
  const d = v ? new Date(/^\d{4}-/.test(v) ? `${v}T00:00:00Z` : `${v} 00:00 UTC`) : null;
  return d && !Number.isNaN(d.getTime()) ? d : new Date(`${fallback}T00:00:00Z`);
}

export default function sitemap(): MetadataRoute.Sitemap {
  // Published posts only, never drafts, on every build. /blog itself is
  // listed once there is something on it; until then it 404s in production.
  const posts = publishedPosts();

  return [
    { url: `${BASE}/`, lastModified: lm("/"), changeFrequency: "weekly", priority: 1.0 },

    // Product pages — what people search for by name.
    // /d5-render is NOT here. next.config.ts 308-redirects it to the homepage,
    // so listing it asked Google to crawl a URL that has no page — the D5 page
    // that exists is /d5-render-cloud-workstation, served by app/[slug].
    { url: `${BASE}/lumion-cloud-gpu`, lastModified: lm("/lumion-cloud-gpu"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/enscape-cloud-gpu`, lastModified: lm("/enscape-cloud-gpu"), changeFrequency: "monthly", priority: 0.8 },
    // D5 queries are the best-ranking cluster in Search Console (positions
    // 4-10) and this page was left out, so it was found only by links.
    { url: `${BASE}/d5-render-cloud-workstation`, lastModified: lm("/d5-render-cloud-workstation"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/d5-render-vs-local-gpu`, lastModified: lm("/d5-render-vs-local-gpu"), changeFrequency: "monthly", priority: 0.7 },
    // Added 2 Oct 2026. Both answer a question people type verbatim, which is
    // what an answer engine can actually cite -- unlike a landing page, which
    // only describes a product. A page absent from here is a page crawlers
    // find late or not at all, so these two lines are not optional.
    { url: `${BASE}/coreframe-vs-irender`, lastModified: lm("/coreframe-vs-irender"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/vram-for-architectural-rendering`, lastModified: lm("/vram-for-architectural-rendering"), changeFrequency: "monthly", priority: 0.8 },
    // Content quick wins (11 Nov 2026): GPU comparison, specs + live prices.
    { url: `${BASE}/rtx-a4000-vs-rtx-a5000`, lastModified: lm("/rtx-a4000-vs-rtx-a5000"), changeFrequency: "monthly", priority: 0.7 },
    // The architectural visualization hub (19 Oct 2026): every archviz tool page, grouped by job.
    { url: `${BASE}/architectural-visualization`, lastModified: lm("/architectural-visualization"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/cloud-rendering-for-architects`, lastModified: lm("/cloud-rendering-for-architects"), changeFrequency: "monthly", priority: 0.8 },
    // Added 10 Oct 2026: answers "render farm vs cloud workstation", a query
    // every result for which was a competitor's blog.
    { url: `${BASE}/cloud-workstation-vs-render-farm`, lastModified: lm("/cloud-workstation-vs-render-farm"), changeFrequency: "monthly", priority: 0.8 },
    // Added 30 Oct 2026 (AEO): "virtual workstation with a GPU" vs a bare GPU server.
    { url: `${BASE}/gpu-workstation-rental-cost`, lastModified: lm("/gpu-workstation-rental-cost"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/virtual-workstation-vs-gpu-server`, lastModified: lm("/virtual-workstation-vs-gpu-server"), changeFrequency: "monthly", priority: 0.8 },
    // AEO plan 1 Nov 2026 (A6, A9): the Vast.ai comparison, the category roundup, and Security and data.
    { url: `${BASE}/vast-ai-alternative-windows-workstation`, lastModified: lm("/vast-ai-alternative-windows-workstation"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/best-cloud-workstations-for-architects`, lastModified: lm("/best-cloud-workstations-for-architects"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/trust`, lastModified: lm("/trust"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/press`, lastModified: lm("/press"), changeFrequency: "monthly", priority: 0.4 },
    // Video and animation rendering (19 Oct 2026): After Effects, Premiere, Blender animation, walkthroughs.
    { url: `${BASE}/video-animation-rendering`, lastModified: lm("/video-animation-rendering"), changeFrequency: "monthly", priority: 0.8 },

    { url: `${BASE}/enterprise`, lastModified: lm("/enterprise"), changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/education`, lastModified: lm("/education"), changeFrequency: "monthly", priority: 0.8 },
    // New route: pricing left the homepage anchor and became a page when the
    // landing page was rebuilt. High priority — it is the second thing anyone
    // looks for after what the product is.
    { url: `${BASE}/pricing`, lastModified: lm("/pricing"), changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/warm-up`, lastModified: lm("/warm-up"), changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/help/software-licences`, lastModified: lm("/help/software-licences"), changeFrequency: "monthly", priority: 0.4 },
    { url: `${BASE}/compute-nodes`, lastModified: lm("/compute-nodes"), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/solutions`, lastModified: lm("/solutions"), changeFrequency: "monthly", priority: 0.7 },

    // The two pages that answer "how does this actually work" — the questions
    // people ask before buying, and the ones AI assistants get asked most.
    { url: `${BASE}/how-to-use`, lastModified: lm("/how-to-use"), changeFrequency: "monthly", priority: 0.9 },

    // The identity page. Brand queries ("what is Coreframe Cloud") returned
    // five other companies and not us, because no page here answered the
    // question at all.
    { url: `${BASE}/about`, lastModified: lm("/about"), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/apps`, lastModified: lm("/apps"), changeFrequency: "monthly", priority: 0.8 },
    // The Connect client's page. People search the app by name, and it had no
    // title, description or canonical of its own until 10 Oct 2026.
    { url: `${BASE}/download`, lastModified: lm("/download"), changeFrequency: "monthly", priority: 0.5 },

    // The guides: the hub pages (owner, 23 Dec 2026), from the data they render from.
    { url: `${BASE}/guides`, lastModified: new Date(GUIDES_UPDATED), changeFrequency: "monthly" as const, priority: 0.8 },
    ...GUIDES.map((g) => ({
      url: `${BASE}/guides/${g.slug}`,
      lastModified: new Date(GUIDES_UPDATED),
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),

    // Per-application landing pages, generated from the same data the pages
    // render from — so a new page cannot be published and left out of here.
    ...SOFTWARE_PAGES.map((page) => ({
      url: `${BASE}/software/${page.slug}`,
      lastModified: parseDay(page.lastUpdated, SOFTWARE_DEFAULT),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),

    // The blog. lastModified is the post's own date, not the build time, so
    // a redeploy does not tell crawlers that every article changed.
    ...(posts.length
      ? [
          {
            url: `${BASE}/blog`,
            // The newest post's date: the index changes when a post does.
            lastModified: new Date(Math.max(...posts.map((p) => new Date(p.dateModified ?? p.datePublished).getTime()))),
            changeFrequency: "weekly" as const,
            priority: 0.6,
          },
        ]
      : []),
    ...posts.map((p) => ({
      url: `${BASE}/blog/${p.slug}`,
      lastModified: new Date(p.dateModified ?? p.datePublished),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),

    // The free render-time calculator (28 Oct 2026), a page of this site.
    { url: `${BASE}/tools/render-time`, lastModified: lm("/tools/render-time"), changeFrequency: "monthly", priority: 0.7 },

    // The free DWG dimension checker, added 2 Oct 2026 (app/dwg-check since
    // 6 Nov 2026). Priority 0.9 -- it answers a question people type verbatim
    // ("find missing dimensions in DWG"), which is the kind of page an answer
    // engine can cite, rather than a landing page that describes a product.
    { url: `${BASE}/dwg-check`, lastModified: lm("/dwg-check"), changeFrequency: "monthly", priority: 0.9 },

    // /contact is NOT here: it is a redirect to /request-demo, and a sitemap
    // should list destinations, not hops.
    { url: `${BASE}/support`, lastModified: lm("/support"), changeFrequency: "yearly", priority: 0.4 },
    { url: `${BASE}/request-demo`, lastModified: lm("/request-demo"), changeFrequency: "yearly", priority: 0.5 },

    { url: `${BASE}/privacy-policy`, lastModified: lm("/privacy-policy"), changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/data-deletion`, lastModified: lm("/data-deletion"), changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/terms-of-service`, lastModified: lm("/terms-of-service"), changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/fair-use-policy`, lastModified: lm("/fair-use-policy"), changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/refund-policy`, lastModified: lm("/refund-policy"), changeFrequency: "yearly", priority: 0.3 },
  ];
}
