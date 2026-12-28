
/**
 * When each page's CONTENT last changed (SEO review 18 Oct 2026, T8). One
 * list for the sitemap's lastmod, the visible "Updated" byline and the
 * WebPage dateModified (components/seo/page-byline.tsx), so they agree. It used
 * to be `new Date()` on almost every URL, which tells crawlers the whole site
 * changes on every deploy, so they learn to ignore lastmod. Bump a date when
 * that page's wording or numbers change; pages built from lib/ data carry
 * their own (lib/cfd-pages.ts, blog posts, software pages).
 */
export const PAGE_UPDATED: Record<string, string> = {
  "/": "2026-11-23",
  "/lumion-cloud-gpu": "2026-11-01",
  "/enscape-cloud-gpu": "2026-11-01",
  "/d5-render-cloud-workstation": "2026-11-01",
  "/d5-render-vs-local-gpu": "2026-10-18",
  "/coreframe-vs-irender": "2026-11-23",
  "/vram-for-architectural-rendering": "2026-10-11",
  "/cloud-rendering-for-architects": "2026-10-18",
  "/architectural-visualization": "2026-10-19",
  "/cloud-workstation-vs-render-farm": "2026-10-11",
  "/virtual-workstation-vs-gpu-server": "2026-11-01",
  "/gpu-workstation-rental-cost": "2026-12-23",
  "/vast-ai-alternative-windows-workstation": "2026-11-09",
  "/best-cloud-workstations-for-architects": "2026-12-28",
  "/trust": "2026-11-01",
  "/press": "2026-12-02",
  "/video-animation-rendering": "2026-10-19",
  "/enterprise": "2026-10-18",
  "/education": "2026-12-01",
  "/pricing": "2026-11-23",
  "/warm-up": "2026-12-27",
  "/help/software-licences": "2026-11-27",
  "/compute-nodes": "2026-11-01",
  "/solutions": "2026-11-01",
  "/how-to-use": "2026-12-23",
  "/about": "2026-11-01",
  "/apps": "2026-10-11",
  "/download": "2026-10-17",
  "/tools/render-time": "2026-12-28",
  "/rtx-a4000-vs-rtx-a5000": "2026-11-11",
  "/dwg-check": "2026-12-28",
  "/request-demo": "2026-10-11",
  "/privacy-policy": "2026-11-24",
  "/data-deletion": "2026-11-24",
  "/terms-of-service": "2026-12-23",
  "/fair-use-policy": "2026-10-28",
  "/refund-policy": "2026-10-18",
  "/support": "2026-10-26",
  // The guides (lib/guides.ts carries each guide's own date, GUIDES_UPDATED).
  "/guides": "2026-12-25",
};

/** The ISO content date of a page, or null if it has none listed. */
export function pageUpdated(path: string): string | null {
  return PAGE_UPDATED[path] ?? null;
}

/** Visible content date of a software page without its own lastUpdated (last edited 11 Oct 2026). */
export const SOFTWARE_CONTENT_DATE = "22 October 2026";
