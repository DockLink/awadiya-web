// default open-next.config.ts file created by @opennextjs/cloudflare
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

export default defineCloudflareConfig({
	// Serve the pages prerendered at build time. Content updates go live on the next deploy.
	// For background revalidation, switch to R2: https://opennext.js.org/cloudflare/caching
	incrementalCache: staticAssetsIncrementalCache,
	enableCacheInterception: true,
});
