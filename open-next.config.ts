// Cloudflare Workers build (29 Dec 2026, owner: move off Vercel after the Hobby pause).
// Phase 1: pages are served from the build (static-assets cache, read-only), so a price
// change needs a rebuild. Phase 2: R2 page cache + KV tags so revalidateTag works again.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
