import "server-only";

import type { Tour } from "@/data/tours";
import {
  prepareTourImage,
  saveRepositoryChanges,
  type RepositoryChange,
} from "@/lib/github-content";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const allowedCategories = new Set([
  "Trekking",
  "Pilgrimage",
  "Expedition",
  "Holiday",
  "Adventure",
]);

export type TourFormValues = Tour;
export type PreparedTourImage = Awaited<ReturnType<typeof prepareTourImage>>;

const managedThumbnailPattern =
  /^\/images\/tours\/tour-[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\.webp$/i;

export function parseTourForm(formData: FormData): TourFormValues | string {
  const slug = String(formData.get("slug") ?? "").trim().toLowerCase();
  const rawPriceAmount = String(formData.get("price_amount") ?? "").trim();
  const priceAmount = rawPriceAmount ? Number(rawPriceAmount) : undefined;
  const tour: TourFormValues = {
    slug,
    title: String(formData.get("title") ?? "").trim(),
    destination: String(formData.get("destination") ?? "").trim(),
    duration: String(formData.get("duration") ?? "").trim(),
    category: String(formData.get("category") ?? "").trim(),
    priceLabel: "Request current price",
    priceAmount,
    image: "",
    description: String(formData.get("description") ?? "").trim(),
    featured: formData.get("featured") === "on",
    published: formData.get("is_published") === "on",
  };

  if (!tour.title || !slug || !tour.destination || !tour.category || !tour.description) {
    return "Please complete all required fields.";
  }
  if (!slugPattern.test(slug)) {
    return "Use a URL-friendly slug, such as annapurna-circuit-trek.";
  }
  if (!allowedCategories.has(tour.category)) {
    return "Choose a valid tour category.";
  }
  if (
    rawPriceAmount &&
    (priceAmount === undefined ||
      !Number.isFinite(priceAmount) ||
      priceAmount < 0 ||
      priceAmount > 1_000_000_000)
  ) {
    return "Enter a valid package price in NPR, or leave it blank to request the current price.";
  }
  if (
    tour.title.length > 120 ||
    tour.destination.length > 120 ||
    tour.duration.length > 80 ||
    tour.category.length > 40 ||
    tour.description.length > 4000
  ) {
    return "One or more fields exceed the allowed length.";
  }

  return tour;
}

export async function saveTourChanges(
  tours: Tour[],
  message: string,
  image?: PreparedTourImage,
  deletedThumbnailPaths: string[] = [],
) {
  const files: RepositoryChange[] = [
    {
      path: "src/data/tours.json",
      content: `${JSON.stringify(tours, null, 2)}\n`,
      encoding: "utf-8",
    },
  ];
  if (image) {
    files.push({
      path: image.path,
      content: image.content,
      encoding: "base64",
    });
  }

  await saveRepositoryChanges(files, deletedThumbnailPaths, message);
}

export function getUnusedManagedThumbnails(
  previousTours: Tour[],
  nextTours: Tour[],
) {
  const stillUsed = new Set(nextTours.map((tour) => tour.image));
  return [
    ...new Set(
      previousTours
        .map((tour) => tour.image)
        .filter(
          (image) => managedThumbnailPattern.test(image) && !stillUsed.has(image),
        )
        .map((image) => `public${image}`),
    ),
  ];
}

export async function getPreparedTourImage(formData: FormData) {
  const value = formData.get("image_file");
  if (value === null || (value instanceof File && value.size === 0)) {
    return null;
  }
  if (!(value instanceof File)) {
    throw new Error("Choose a valid image file.");
  }

  return prepareTourImage(value);
}

export function getTourSaveError(error: unknown, fallback: string) {
  if (
    error instanceof Error &&
    (error.message.startsWith("Choose a JPG") ||
      error.message.startsWith("The selected file contents") ||
      error.message.startsWith("The compressed thumbnail"))
  ) {
    return error.message;
  }
  return fallback;
}
