"use client";

import Link from "next/link";
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import ContactForm from "@/components/contact/ContactForm";
import { siteConfig } from "@/data/site";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { translate } from "@/data/messages";
import { useLocale } from "@/components/LocaleProvider";

export default function ContactPage() {
    const locale = useLocale();
    const contactDetails = siteConfig.contact;
  return (
    <>
      <section className="bg-navy py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange">
            {translate(locale, "contactHeroEyebrow")}
          </p>

          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
            {translate(locale, "contactTitle")}
          </h1>

          <p className="mt-5 max-w-2xl leading-8 text-slate-300">
            {translate(locale, "contactDescription")}
          </p>
        </div>
      </section>

      <section className="bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-start gap-10 px-5 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 lg:px-8">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-coral">
              {translate(locale, "contactInfoEyebrow")}
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-navy">
              {translate(locale, "contactInfoTitle")}
            </h2>

            <p className="mt-4 leading-7 text-slate-600">
              {translate(locale, "contactInfoDescription")}
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-orange/10 text-orange">
                  <Phone className="size-5" />
                </div>

                <div>
                  <h3 className="font-bold text-navy">
                    {translate(locale, "phoneNumbers")}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {contactDetails.phoneDisplay}
                  </p>
                </div>
              </div>

              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5 transition hover:border-orange/50"
              >
                <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-700">
                  <MessageCircle className="size-5" />
                </div>

                <div>
                  <h3 className="font-bold text-navy">
                    {translate(locale, "whatsappLabel")}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {translate(locale, "whatsappMessage")}
                  </p>
                </div>
              </a>

              <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-orange/10 text-orange">
                  <Mail className="size-5" />
                </div>

                <div>
                  <h3 className="font-bold text-navy">
                    {translate(locale, "emailLabel")}
                  </h3>
                  <p className="mt-1 break-all text-sm text-slate-600">
                    {contactDetails.email}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-orange/10 text-orange">
                  <MapPin className="size-5" />
                </div>

                <div>
                  <h3 className="font-bold text-navy">
                    {translate(locale, "locationLabel")}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {contactDetails.location}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-orange/10 text-orange">
                  <Clock className="size-5" />
                </div>

                <div>
                  <h3 className="font-bold text-navy">
                    {translate(locale, "availability")}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {translate(locale, "availabilityDescription")}
                  </p>
                </div>
              </div>
            </div>

            <Link
              href="/tours"
              className="mt-7 inline-flex font-semibold text-coral transition hover:text-navy"
            >
              {translate(locale, "browsePackages")} →
            </Link>
          </div>

          <ContactForm />
        </div>
      </section>
    </>
  );
}