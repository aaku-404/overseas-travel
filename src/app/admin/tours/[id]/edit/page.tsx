
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { requireAdmin } from "@/lib/admin-auth";
import { getRepositoryTours } from "@/lib/github-content";
import TourForm from "@/components/admin/TourForm";
import { updateTour } from "@/app/admin/tours/[id]/edit/actions";

type EditTourPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditTourPage({
  params,
}: EditTourPageProps) {
  const { id } = await params;
  await requireAdmin();
  const tours = await getRepositoryTours();
  const tour = tours.find((item) => item.slug === id);

  if (!tour) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-cream px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/admin/tours"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-coral"
        >
          <ArrowLeft className="size-4" />
          Back to tours
        </Link>

        <div className="mt-6">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-coral">
            Content management
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-navy">
            Edit tour
          </h1>

          <p className="mt-3 text-slate-600">
            Update the package details and publication settings.
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <TourForm
            initialTour={{
              id: tour.slug,
              title: tour.title,
              slug: tour.slug,
              destination: tour.destination,
              duration: tour.duration,
              category: tour.category,
              price_amount: tour.priceAmount ?? "",
              description: tour.description,
              image: tour.image,
              featured: Boolean(tour.featured),
              is_published: tour.published,
            }}
            action={updateTour}
          />
        </div>
      </div>
    </main>
  );
}
