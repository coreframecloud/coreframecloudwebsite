import type { BlogPost } from "./types";
import { blenderInteriorRender } from "./posts/blender-interior-render";
import { laptopD5Lumion } from "./posts/laptop-d5-lumion";
import { costWorkstationFarmBuy } from "./posts/cost-workstation-farm-buy";
import { afterEffectsRemoteGpu } from "./posts/after-effects-remote-gpu";
import { cloudRenderingVsBuyingWorkstation } from "./posts/cloud-rendering-vs-buying-workstation";
import { d5RenderSystemRequirementsLaptop } from "./posts/d5-render-system-requirements-laptop";
import { realisticInteriorRendersDesignOptions } from "./posts/realistic-interior-renders-design-options";
import { checkDwgDimensionsWithoutAutocad } from "./posts/check-dwg-dimensions-without-autocad";
import { lumionSystemRequirements } from "./posts/lumion-system-requirements";
import { enscapeSystemRequirements } from "./posts/enscape-system-requirements";
import { switchingToD5RenderModelChanges } from "./posts/switching-to-d5-render-model-changes";
import { runComfyuiFluxWithoutAPowerfulPc } from "./posts/run-comfyui-flux-without-a-powerful-pc";
import { davinciResolvePremiereLaptopCloudGpu } from "./posts/davinci-resolve-premiere-laptop-cloud-gpu";
import { unrealEngineUnityLaptopCloudGpu } from "./posts/unreal-engine-unity-laptop-cloud-gpu";
import { solidworksFusionKeyshotSystemRequirements } from "./posts/solidworks-fusion-keyshot-system-requirements";
import { whatToLookForInACloudWorkstation } from "./posts/what-to-look-for-in-a-cloud-workstation";
import { afterEffectsSystemRequirements } from "./posts/after-effects-system-requirements";
import { premiereProSystemRequirements } from "./posts/premiere-pro-system-requirements";
import { davinciResolveSystemRequirements } from "./posts/davinci-resolve-system-requirements";

/** Newest first; posts with the same date keep this editorial order. */
export const POSTS: BlogPost[] = [
  // DRAFTS, video segment (7 Dec 2026): system-requirements posts from Adobe's
  // and Blackmagic's own pages. draft: true until the owner approves each one.
  afterEffectsSystemRequirements,
  premiereProSystemRequirements,
  davinciResolveSystemRequirements,
  // Published 5 Dec 2026 (owner: buyer's checklist, no competitor named).
  whatToLookForInACloudWorkstation,
  // DRAFTS, segment batch 1 (29 Nov 2026, plans/blog-calendar-segments-20261129.md).
  // draft: true keeps them off production; the owner flips each one to publish.
  solidworksFusionKeyshotSystemRequirements,
  unrealEngineUnityLaptopCloudGpu,
  davinciResolvePremiereLaptopCloudGpu,
  runComfyuiFluxWithoutAPowerfulPc,
  // Published 16 Nov 2026 (weekly loop: that week's Reddit pain point).
  switchingToD5RenderModelChanges,
  // Published 11 Nov 2026 (content quick wins: the D5 requirements format).
  lumionSystemRequirements,
  enscapeSystemRequirements,
  // Published 9 Nov 2026 (weekly AEO loop: promote the free DWG checker).
  checkDwgDimensionsWithoutAutocad,
  // Published 6 Nov 2026 (weekly AEO loop: Reddit questions that week).
  realisticInteriorRendersDesignOptions,
  // Published 19 Oct 2026 (Search Console question queries).
  cloudRenderingVsBuyingWorkstation,
  d5RenderSystemRequirementsLaptop,
  laptopD5Lumion,
  costWorkstationFarmBuy,
  blenderInteriorRender,
  afterEffectsRemoteGpu,
];

/**
 * Are draft posts visible on THIS build?
 *
 * Gated on the Vercel environment, not NODE_ENV, because the owner reviews on
 * a Vercel PREVIEW deployment, and a preview is a production `next build`
 * just like the live site. The rules:
 *
 *   VERCEL_ENV=production  -> hidden. Always. No env var overrides this, so
 *                             merging a branch with drafts in it cannot
 *                             publish them.
 *   VERCEL_ENV=preview     -> visible (with a draft banner, still noindex).
 *   VERCEL_ENV=development -> visible (`vercel dev`).
 *   no VERCEL_ENV:
 *     `next dev`           -> visible.
 *     `next build/start`   -> hidden, unless BLOG_SHOW_DRAFTS=1 is set
 *                             explicitly. A local production build should
 *                             behave like the live site by default.
 *
 * Read at build time: every blog route is statically generated, so this
 * decides which pages exist in the build at all.
 */
export function showDrafts(): boolean {
  const vercelEnv = process.env.VERCEL_ENV;
  if (vercelEnv === "production") return false;
  if (vercelEnv === "preview" || vercelEnv === "development") return true;
  if (process.env.NODE_ENV !== "production") return true;
  return process.env.BLOG_SHOW_DRAFTS === "1";
}

/** Posts that exist on this build: published ones, plus drafts where allowed. */
export function visiblePosts(): BlogPost[] {
  const drafts = showDrafts();
  return POSTS.filter((p) => !p.draft || drafts);
}

/** Posts that are live and indexable everywhere. Used by the sitemap and footer. */
export function publishedPosts(): BlogPost[] {
  return POSTS.filter((p) => !p.draft);
}

export function getVisiblePost(slug: string): BlogPost | undefined {
  return visiblePosts().find((p) => p.slug === slug);
}

export const BLOG_AUTHOR = "Coreframe team";

/** "10 October 2026", in India time. */
export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00+05:30`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}
