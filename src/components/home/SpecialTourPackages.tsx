
"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import HomeTourCarousel from "@/components/home/HomeTourCarousel";
import TourCard from "@/components/tours/TourCard";
import { tours } from "@/data/tours";
import { translate } from "@/data/messages";
import { useLocale } from "@/components/LocaleProvider";

export default function SpecialTourPackages() {
  const locale = useLocale();
  const latestTours = [...tours].reverse().filter((tour) => tour.published);

  return (
    <section className="bg-cream px-5 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-coral">
              {translate(locale, "packagesEyebrow")}
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
              {translate(locale, "packagesTitle")}
            </h2>

            <p className="mt-4 leading-7 text-slate-600">
              {translate(locale, "packagesDescription")}
            </p>
          </div>

          <Link
            href="/tours"
            className="inline-flex w-fit items-center gap-2 font-semibold text-coral transition hover:gap-3"
          >
            {translate(locale, "viewAllTours")}
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {latestTours.length > 0 ? (
          <HomeTourCarousel count={latestTours.length} locale={locale}>
            {latestTours.map((tour, index) => (
              <div
                key={tour.slug}
                data-tour-slide
                role="group"
                aria-roledescription="slide"
                aria-label={`${translate(locale, "tourSlide")} ${index + 1} of ${latestTours.length}`}
                className="w-[86%] min-w-0 shrink-0 snap-start sm:w-[47%] lg:w-[31.5%]"
              >
                <TourCard tour={tour} priority={index < 3} />
              </div>
            ))}
          </HomeTourCarousel>
        ) : (
          <p className="mt-10 text-slate-600">
            {translate(locale, "noPackages")}
          </p>
        )}
      </div>
    </section>
  );
}
