import type { MetadataRoute } from "next";
import { tours } from "@/data/tours";
import { siteUrl } from "@/lib/seo";

const publicRoutes = [
  "/",
  "/tours",
  "/destinations",
  "/services",
  "/about",
  "/contact",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = publicRoutes.map((route) => ({
    url: new URL(route, siteUrl).toString(),
    changeFrequency: "weekly" as const,
  }));
  const tourPages = tours
    .filter((tour) => tour.published)
    .map((tour) => ({
      url: new URL(`/tours/${tour.slug}`, siteUrl).toString(),
      changeFrequency: "monthly" as const,
      ...(tour.image
        ? { images: [new URL(tour.image, siteUrl).toString()] }
        : {}),
    }));

  return [...pages, ...tourPages];
}
