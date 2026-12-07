import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

/**
 * OpenNext Cloudflare adapter config — required for `npx opennextjs-cloudflare build`.
 *
 * This app is 100% static (every route prerendered, no ISR/revalidation), so we
 * use the official SSG recipe: the read-only static-assets incremental cache
 * (prerendered pages are served straight from the worker's static assets) plus
 * cache interception (cached requests skip the NextServer entirely).
 *
 * IMPORTANT: `defineCloudflareConfig()` WITHOUT an incremental cache override
 * falls back to the "dummy" cache — every prerendered-page lookup misses at
 * runtime, and with `dynamicParams = false` on /[slug] that made every tool
 * page 404 ("That tool does not exist") after deploy. Don't remove this override.
 */
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
