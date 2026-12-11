"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Clock3, MapPin, MessageCircle } from "lucide-react";
import TourPrice from "@/components/tours/TourPrice";
import type { Tour } from "@/data/tours";
import { translate, translateCategory } from "@/data/messages";
import { useLocale } from "@/components/LocaleProvider";
import { getWhatsAppUrl } from "@/lib/whatsapp";

export default function TourDetailContent({ tour }: { tour: Tour }) {
  const locale = useLocale();
  const whatsappUrl = getWhatsAppUrl(
    `Hello, I am interested in ${tour.title}. Please share the itinerary, departure dates and current price.`,
  );

  return (
    <>
      <section className="bg-navy px-5 py-8 text-white">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/tours"
            className="inline-flex items-center gap-2 text-sm text-slate-300 transition hover:text-orange"
          >
            <ArrowLeft className="size-4" />
            {translate(locale, "tourBack")}
          </Link>
        </div>
      </section>

      <section className="bg-cream px-5 py-10 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-slate-200">
              {tour.image ? (
                <Image
                  src={tour.image}
                  alt={tour.title}
                  fill
                  sizes="(max-width: 1023px) 100vw, 60vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center bg-slate-200 text-slate-500">
                  {translate(locale, "tourImageComingSoon")}
                </div>
              )}
            </div>

            <div className="mt-8">
              <span className="rounded-full bg-orange/10 px-3 py-1.5 text-sm font-semibold text-orange-700">
                {translateCategory(locale, tour.category)}
              </span>

              <h1 className="mt-5 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
                {tour.title}
              </h1>

              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-600">
                <span className="flex items-center gap-2">
                  <MapPin className="size-4 text-coral" />
                  {tour.destination}
                </span>

                {tour.duration && (
                  <span className="flex items-center gap-2">
                    <Clock3 className="size-4 text-coral" />
                    {tour.duration}
                  </span>
                )}
              </div>

              <div className="mt-8 border-t border-slate-200 pt-6">
                <h2 className="text-xl font-bold text-navy">
                  {translate(locale, "aboutJourney")}
                </h2>

                <p className="mt-4 leading-8 text-slate-600">
                  {tour.description}
                </p>

                <p className="mt-4 leading-8 text-slate-600">
                  {translate(locale, "tripDetailsNote")}
                </p>
              </div>
            </div>
          </div>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-8">
            <p className="text-sm text-slate-500">
              {translate(locale, "pricePackage")}
            </p>

            <TourPrice
              amount={tour.priceAmount}
              fallback={translate(locale, "requestPrice")}
              showNote
              className="mt-2 block text-2xl font-bold text-navy"
            />

            <p className="mt-4 text-sm leading-6 text-slate-600">
              {translate(locale, "pricingDescription")}
            </p>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-coral px-5 py-3.5 font-semibold !text-white transition hover:opacity-90"
            >
              <MessageCircle className="size-5" />
              {translate(locale, "enquire")} on WhatsApp
            </a>

            <p className="mt-4 text-xs leading-5 text-slate-500">
              {translate(locale, "finalPriceNote")}
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}
