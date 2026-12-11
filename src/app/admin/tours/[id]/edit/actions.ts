
"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { getRepositoryTours } from "@/lib/github-content";
import {
    getPreparedTourImage,
    getTourSaveError,
    getUnusedManagedThumbnails,
    parseTourForm,
    saveTourChanges,
} from "@/lib/tour-admin";

export type UpdateTourState = {
    error: string;
};

export async function updateTour(
    _previousState: UpdateTourState,
    formData: FormData,
): Promise<UpdateTourState> {
    await requireAdmin();

    const id = String(formData.get("id") ?? "").trim();
    const tour = parseTourForm(formData);
    if (!id) return { error: "Missing tour ID." };
    if (typeof tour === "string") return { error: tour };

    try {
        const tours = await getRepositoryTours();
        const currentIndex = tours.findIndex((item) => item.slug === id);
        if (currentIndex === -1) return { error: "Tour not found." };
        if (tours.some((item) => item.slug === tour.slug && item.slug !== id)) {
            return { error: "That slug already exists. Please choose another." };
        }

        const image = await getPreparedTourImage(formData);
        tour.image = image?.publicPath ?? tours[currentIndex].image;
        const updatedTours = [...tours];
        updatedTours[currentIndex] = tour;
        const deletedThumbnails = getUnusedManagedThumbnails(tours, updatedTours);
        await saveTourChanges(
            updatedTours,
            `Update tour ${tour.slug}`,
            image ?? undefined,
            deletedThumbnails,
        );
    } catch (error) {
        console.error("Failed to update tour:", error);
        return {
            error: getTourSaveError(
                error,
                "Unable to update the tour. Check the GitHub settings and try again.",
            ),
        };
    }

    revalidatePath("/tours");
    revalidatePath("/");
    revalidatePath(`/tours/${id}`);
    revalidatePath(`/tours/${tour.slug}`);
    redirect("/admin/tours");
}
