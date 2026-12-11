
"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { getRepositoryTours } from "@/lib/github-content";
import { getUnusedManagedThumbnails, saveTourChanges } from "@/lib/tour-admin";

export type DeleteTourState = {
  error: string;
  success: string;
};

export async function deleteTour(
  _previousState: DeleteTourState,
  formData: FormData,
): Promise<DeleteTourState> {
  await requireAdmin();
  const slug = String(formData.get("id") ?? "").trim();
  if (!slug) return { error: "Missing tour ID.", success: "" };

  try {
    const tours = await getRepositoryTours();
    const remainingTours = tours.filter((tour) => tour.slug !== slug);
    if (remainingTours.length === tours.length) {
      return { error: "Tour not found.", success: "" };
    }

    const deletedThumbnails = getUnusedManagedThumbnails(tours, remainingTours);
    await saveTourChanges(
      remainingTours,
      `Delete tour ${slug}`,
      undefined,
      deletedThumbnails,
    );
  } catch (error) {
    console.error("Failed to delete tour:", error);
    return { error: "Unable to delete this tour. Please try again.", success: "" };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/tours");
  revalidatePath("/tours");
  revalidatePath("/");
  revalidatePath(`/tours/${slug}`);
  return { error: "", success: "Tour deleted. The website updates after the Vercel deployment completes." };
}
