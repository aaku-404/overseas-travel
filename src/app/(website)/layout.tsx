
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { siteConfig } from "@/data/site";
import { siteUrl, socialImageUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: {
    default: "Himalayan Tours & Trekking Packages",
    template: "%s | Overseas Travel Assistance",
  },
  description:
    "Explore Himalayan trekking, Nepal holidays and Kailash Mansarovar pilgrimage journeys. Browse tour packages and contact our team for current details.",
  openGraph: {
    title: "Himalayan Tours & Trekking Packages",
    description:
      "Explore Himalayan trekking, Nepal holidays and Kailash Mansarovar pilgrimage journeys with Overseas Travel Assistance.",
    siteName: siteConfig.name,
    type: "website",
    locale: "en_US",
    images: [
      {
        url: socialImageUrl,
        width: 1200,
        height: 630,
        alt: "Overseas Travel Assistance — explore the Himalayas",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Himalayan Tours & Trekking Packages",
    description:
      "Explore Himalayan trekking, Nepal holidays and pilgrimage journeys.",
    images: [socialImageUrl],
  },
};

type WebsiteLayoutProps = {
  children: ReactNode;
};

export default function WebsiteLayout({
  children,
}: WebsiteLayoutProps) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": `${siteUrl.toString()}#organization`,
    name: siteConfig.name,
    description: siteConfig.description,
    url: siteUrl.toString(),
    image: socialImageUrl,
    logo: new URL("/logo.png", siteUrl).toString(),
    email: siteConfig.contact.email,
    telephone: `+${siteConfig.contact.whatsappNumber}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.contact.location,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}
