import type { MetadataRoute } from "next";
import { legalPages, site } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/ella-yoga-classes", "/retreats", "/our-story", "/gallery", "/donate", "/contact"];
  const legal = legalPages.map((p): string => p.href);
  return [...routes, ...legal].map((r) => ({
    url: `${site.url}${r}`,
    changeFrequency: r === "" || r === "/retreats" ? "weekly" : "monthly",
    priority: r === "" ? 1 : legal.includes(r) ? 0.2 : 0.8,
  }));
}
