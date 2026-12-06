import type { MetadataRoute } from "next";
import { projects } from "@/content/portfolio";
import { indexable, siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!indexable) return [];
  return ["/", ...projects.map(project => `/work/${project.slug}`)].map(path => ({ url: new URL(path, siteUrl).href }));
}
