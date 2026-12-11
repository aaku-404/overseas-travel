
"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock3, MapPin, MessageCircle } from "lucide-react";
import type { Tour } from "@/data/tours";
import { translate, translateCategory } from "@/data/messages";
import TourPrice from "@/components/tours/TourPrice";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { useLocale } from "@/components/LocaleProvider";

type TourCardProps = {
  tour: Tour;
  priority?: boolean;
};

export default function TourCard({ tour, priority = false }: TourCardProps) {
  const locale = useLocale();
  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link
        href={`/tours/${tour.slug}`}
        className="relative block aspect-[3/2] overflow-hidden bg-slate-200"
        aria-label={`${translate(locale, "details")}: ${tour.title}`}
      >
        <Image
          src={tour.image || "/images/kailash-mansarovar.jpg"}
          alt={tour.title}
          loading={priority ? "eager" : "lazy"}
          fill
          sizes="(max-width: 639px) 86vw, (max-width: 1023px) 47vw, 32vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />

        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-navy shadow-sm">
          {translateCategory(locale, tour.category)}
        </span>
      </Link>

      <div className="p-4">
        <div className="flex items-center gap-1.5 text-sm text-slate-500">
          <MapPin className="size-4 shrink-0 text-coral" />
          <span>{tour.destination}</span>
        </div>

        <h3 className="mt-2 text-base font-bold text-navy transition group-hover:text-coral">
          <Link href={`/tours/${tour.slug}`}>{tour.title}</Link>
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm leading-5 text-slate-600">
          {tour.description}
        </p>

        <div className="mt-3 flex items-start gap-2 border-t border-slate-100 pt-3 text-sm text-slate-500">
          <Clock3 className="mt-0.5 size-4 shrink-0" />
          <span>{tour.duration}</span>
        </div>

        <div className="mt-4">
          <p className="text-xs text-slate-500">
            {translate(locale, "pricePackage")}
          </p>
          <TourPrice
            amount={tour.priceAmount}
            fallback={translate(locale, "requestPrice")}
            showNote
            className="mt-1 block font-bold text-navy"
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link
            href={`/tours/${tour.slug}`}
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-navy px-2.5 py-2.5 text-xs font-semibold !text-white transition hover:bg-navy-light"
          >
            {translate(locale, "details")}
            <ArrowRight className="size-4" />
          </Link>

          <a
            href={getWhatsAppUrl(
              `Hello, I would like details about ${tour.title}, including itinerary, available dates, and package pricing.`,
            )}
            aria-label={`${translate(locale, "enquire")} on WhatsApp: ${tour.title}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-coral px-2.5 py-2.5 text-xs font-semibold !text-white transition hover:opacity-90"
          >
            <MessageCircle className="size-4" />
            WhatsApp
          </a>
        </div>
      </div>
    </article>
  );
}
