import type { Metadata } from "next";
import { profile } from "@/content/portfolio";

// Set SITE_URL to the public origin only for a production deployment.
export const siteUrl = process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined;
export const indexable = Boolean(siteUrl) && process.env.VERCEL_ENV !== "preview";

export function pageMetadata(title: string, description: string, path: string, image: string): Metadata {
  const url = siteUrl && new URL(path, siteUrl);
  const images = siteUrl ? [new URL(image, siteUrl).href] : [];
  return {
    title, description,
    alternates: url ? { canonical: url } : undefined,
    openGraph: { type: "website", title, description, siteName: profile.name, url, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
