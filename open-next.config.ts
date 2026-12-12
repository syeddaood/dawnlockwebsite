import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Every page on this site is built ahead of time and never revalidated.
// Without a cache configured here the Worker threw those built pages away
// and rendered each one again on every request. This read-only cache serves
// the built copies instead, and cache interception lets the Worker answer
// with one without loading the page's server code first.
// See https://opennext.js.org/cloudflare/caching ("SSG site").
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
