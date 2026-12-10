import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

/*
 * Serve prerendered pages (and the Open Graph image) from the build output in
 * Workers static assets, instead of re-rendering them inside the Worker on
 * every request. Without an incremental cache, every request was a cache MISS
 * and pages rendered in the Worker, where /public and /assets files are not on
 * the filesystem: the resume links disappeared and the OG image lost its fonts.
 *
 * Read-only cache: fine because the site has no on-demand revalidation. If
 * GITHUB_REPOS_LIVE (hourly revalidate) is ever enabled, switch to the R2 or KV
 * incremental cache: https://opennext.js.org/cloudflare/caching
 */
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
