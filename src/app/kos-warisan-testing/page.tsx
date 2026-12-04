import React from "react";
import type { Metadata } from "next";
import { developer } from "@/data/apps";
import { generateBreadcrumbSchema } from "@/lib/seo";
import { KosTestingGuide } from "@/components/testing/KosTestingGuide";

const PAGE_URL = `${developer.website}/kos-warisan-testing/`;

export const metadata: Metadata = {
  title: {
    absolute:
      "Cara Ikut Closed Testing KOS Warisan Simulator | Panduan Google Play",
  },
  description:
    "Panduan lengkap dan mudah cara bergabung Closed Testing KOS Warisan Simulator di Google Play Store lewat Google Group resmi, lengkap dengan alasan bergabung, pertimbangan jujur, dan solusi kendala.",
  alternates: {
    canonical: PAGE_URL,
    languages: { "x-default": PAGE_URL },
  },
  openGraph: {
    title: "Cara Ikut Closed Testing KOS Warisan Simulator",
    description:
      "Gabung Google Group resmi dan mainkan KOS Warisan Simulator lebih awal langsung dari Google Play Store dalam 4 langkah mudah.",
    url: PAGE_URL,
    type: "website",
    images: [
      {
        url: "/images/kos-warisan/banner.jpg",
        width: 1024,
        height: 500,
        alt: "KOS Warisan Simulator Closed Testing",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cara Ikut Closed Testing KOS Warisan Simulator",
    description:
      "Panduan 4 langkah mudah ikut Closed Testing KOS Warisan Simulator di Google Play Store.",
    images: ["/images/kos-warisan/banner.jpg"],
  },
};

export default function KosWarisanTestingPage() {
  const breadcrumbLd = generateBreadcrumbSchema([
    { name: "Home", url: `${developer.website}/` },
    { name: "KOS Warisan Simulator Closed Testing", url: PAGE_URL },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <KosTestingGuide />
    </>
  );
}
