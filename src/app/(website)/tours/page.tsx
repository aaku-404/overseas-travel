
import TourCatalogue from "@/components/tours/TourCatalogue";
import { tours } from "@/data/tours";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Tour Packages",
  description:
    "Browse Himalayan trekking, pilgrimage and Nepal holiday packages. Compare destinations and contact our team for itineraries, dates and current pricing.",
  path: "/tours",
});

export default function ToursPage() {
  return <TourCatalogue tours={tours.filter((tour) => tour.published)} />;
}
