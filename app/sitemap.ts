import type { MetadataRoute } from "next";
import { site } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/ella-yoga-classes", "/retreats", "/our-story", "/gallery", "/donate", "/contact", "/privacy"];
  return routes.map((r) => ({
    url: `${site.url}${r}`,
    changeFrequency: r === "" || r === "/retreats" ? "weekly" : "monthly",
    priority: r === "" ? 1 : r === "/privacy" ? 0.2 : 0.8,
  }));
}
