import type { Metadata } from "next";
import { siteConfig } from "@/data/site";

const configuredUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
  process.env.VERCEL_URL?.trim();
const normalizedUrl = configuredUrl
  ? /^https?:\/\//i.test(configuredUrl)
    ? configuredUrl
    : `https://${configuredUrl}`
  : "http://localhost:3000";

export const siteUrl = new URL(normalizedUrl);
export const socialImageUrl = new URL(
  "/opengraph-image.jpg",
  siteUrl,
).toString();

export function createPageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const canonical = new URL(path, siteUrl).toString();
  const conciseDescription = description
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);
  const image = {
    url: socialImageUrl,
    width: 1200,
    height: 630,
    alt: `${siteConfig.name} — Himalayan travel and tour packages`,
  };

  return {
    title,
    description: conciseDescription,
    alternates: { canonical },
    openGraph: {
      title,
      description: conciseDescription,
      url: canonical,
      siteName: siteConfig.name,
      type: "website",
      locale: "en_US",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: conciseDescription,
      images: [socialImageUrl],
    },
  };
}
