// default open-next.config.ts file created by @opennextjs/cloudflare
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

/**
 * Pages without CMS content are prerendered at build time and served from here (read-only).
 * CMS pages (Ella, Retreats, Donate, Book, Home, Contact) aren't cached at all: they read
 * Supabase on every visit (lib/cms/*), so CMS edits show straight away without R2 or a rebuild.
 * "use cache" entries (e.g. the footer year) can't be stored here, so they are skipped quietly
 * instead of logging an error on every visit.
 */
const pageCache: typeof staticAssetsIncrementalCache = Object.create(staticAssetsIncrementalCache, {
	get: {
		value: (key: string, cacheType?: string) =>
			cacheType === "composable" ? Promise.resolve(null) : staticAssetsIncrementalCache.get(key, cacheType as never),
	},
	set: {
		value: (key: string, value: unknown, cacheType?: string) =>
			cacheType === "composable" ? Promise.resolve() : staticAssetsIncrementalCache.set(key, value as never, cacheType as never),
	},
});

export default defineCloudflareConfig({
	incrementalCache: pageCache,
	enableCacheInterception: true,
});
