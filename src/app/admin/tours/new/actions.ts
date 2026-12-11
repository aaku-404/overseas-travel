
"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { getRepositoryTours } from "@/lib/github-content";
import {
    getPreparedTourImage,
    getTourSaveError,
    parseTourForm,
    saveTourChanges,
} from "@/lib/tour-admin";

export type TourFormState = {
    error: string;
};

export async function createTour(
    _previousState: TourFormState,
    formData: FormData,
): Promise<TourFormState> {
    await requireAdmin();

    const tour = parseTourForm(formData);
    if (typeof tour === "string") return { error: tour };

    try {
        const image = await getPreparedTourImage(formData);
        if (!image) return { error: "Upload a thumbnail image for this tour." };
        tour.image = image.publicPath;
        const tours = await getRepositoryTours();
        if (tours.some((item) => item.slug === tour.slug)) {
            return { error: "That slug already exists. Please choose another." };
        }
        await saveTourChanges([...tours, tour], `Add tour ${tour.slug}`, image ?? undefined);
    } catch (error) {
        console.error("Failed to create tour:", error);
        return {
            error: getTourSaveError(
                error,
                "Unable to save the tour. Check the GitHub settings and try again.",
            ),
        };
    }

    revalidatePath("/tours");
    revalidatePath("/");
    revalidatePath(`/tours/${tour.slug}`);
    redirect("/admin/tours");
}
