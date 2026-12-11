
"use client";

import {
  Compass,
  Headset,
  MapPinned,
  ShieldCheck,
  Users,
} from "lucide-react";
import { translate } from "@/data/messages";
import { useLocale } from "@/components/LocaleProvider";

const benefits = [
  {
    icon: Compass,
    titleKey: "benefitCuratedTitle",
    descriptionKey: "benefitCuratedDescription",
  },
  {
    icon: ShieldCheck,
    titleKey: "benefitClearTitle",
    descriptionKey: "benefitClearDescription",
  },
  {
    icon: Users,
    titleKey: "benefitPersonalTitle",
    descriptionKey: "benefitPersonalDescription",
  },
  {
    icon: MapPinned,
    titleKey: "benefitMountainTitle",
    descriptionKey: "benefitMountainDescription",
  },
  {
    icon: Headset,
    titleKey: "benefitSupportTitle",
    descriptionKey: "benefitSupportDescription",
  },
] as const;

export default function WhyChooseUs() {
  const locale = useLocale();
  return (
    <section className="bg-white px-5 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-coral">
            {translate(locale, "whyEyebrow")}
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            {translate(locale, "whyTitle")}
          </h2>

          <p className="mt-4 leading-7 text-slate-600">
            {translate(locale, "whyDescription")}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <article
                key={benefit.titleKey}
                className="rounded-2xl border border-slate-100 bg-slate-50 p-5 text-center transition hover:-translate-y-1 hover:border-orange/40 hover:bg-white hover:shadow-lg"
              >
                <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-orange/10 text-orange">
                  <Icon className="size-6" />
                </div>

                <h3 className="mt-4 text-sm font-bold text-navy sm:text-base">
                  {translate(locale, benefit.titleKey)}
                </h3>

                <p className="mt-2 text-xs leading-6 text-slate-600 sm:text-sm">
                  {translate(locale, benefit.descriptionKey)}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
