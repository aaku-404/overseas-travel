import { notFound } from "next/navigation";
import TourDetailContent from "@/components/tours/TourDetailContent";
import { tours } from "@/data/tours";

type TourDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return tours
    .filter((tour) => tour.published)
    .map((tour) => ({ slug: tour.slug }));
}

export async function generateMetadata({ params }: TourDetailPageProps) {
  const { slug } = await params;
  const tour = tours.find((item) => item.slug === slug && item.published);

  if (!tour) {
    return { title: "Tour Not Found" };
  }

  return {
    title: tour.title,
    description: tour.description,
  };
}

export default async function TourDetailPage({
  params,
}: TourDetailPageProps) {
  const { slug } = await params;
  const tour = tours.find((item) => item.slug === slug && item.published);

  if (!tour) {
    notFound();
  }

  return <TourDetailContent tour={tour} />;
}
