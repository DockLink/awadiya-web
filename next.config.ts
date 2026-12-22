import type { NextConfig } from "next";

/** Photos uploaded in the CMS are served from Supabase Storage. */
const supabaseUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  /* config options here */
  // Dev only: lets a Cloudflare quick tunnel (used to test OnePay payments locally) load the dev server's assets.
  allowedDevOrigins: ["*.trycloudflare.com"],
  experimental: {
    agentFeedback: true,
    // Keeps "use cache" working. Don't switch to `cacheComponents`: OpenNext on Cloudflare doesn't
    // fully support it, and pages with dynamic parts (/admin/*) stay on "Loading…" forever.
    useCache: true,
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  async redirects() {
    // Old avadiya.com addresses, so existing Google results and shared links keep working.
    return [
      { source: "/1-world-yoga-shala-ella", destination: "/ella-yoga-classes", permanent: true },
      { source: "/avadiya-spiritual-retreat", destination: "/retreats", permanent: true },
      { source: "/awakening-yoga-retreat", destination: "/retreats", permanent: true },
      { source: "/ayurveda-medicines", destination: "/retreats", permanent: true },
      { source: "/forest-living-immersion", destination: "/retreats", permanent: true },
      { source: "/jungle-reset", destination: "/retreats", permanent: true },
      { source: "/about-us", destination: "/our-story", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
      { source: "/privacy-policy", destination: "/privacy", permanent: true },
      { source: "/terms", destination: "/terms-and-conditions", permanent: true },
      { source: "/m/bookings", destination: "/contact", permanent: true },
      { source: "/m/account", destination: "/", permanent: true },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: supabaseUrl ? [new URL(`${supabaseUrl}/storage/v1/object/public/**`)] : [],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

import('@opennextjs/cloudflare').then(m => m.initOpenNextCloudflareForDev());
