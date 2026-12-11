import React from "react";
import type { Metadata } from "next";
import { Hero } from "@/components/sections/Hero";
import { AppGrid } from "@/components/sections/AppGrid";
import { Featured } from "@/components/sections/Featured";
import { About } from "@/components/sections/About";
import { BuyingGuides } from "@/components/blog/BuyingGuides";
import Link from "next/link";
import { apps } from "@/data/apps";
import { generateWebsiteSchema, generateAppsItemListSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "D Lucky X | Game Android Gratis, Gaming Gear & Panduan Gadget Anak" },
  description:
    "Game Android gratis, aplikasi belajar anak, dan editor PDF offline, plus tips game mobile, rekomendasi gaming gear, dan panduan gadget anak dari studio Indonesia D Lucky X.",
  alternates: {
    canonical: "https://dluckyx.cloud/",
    languages: { "x-default": "https://dluckyx.cloud/" },
  },
};

export default function HomePage() {
  const websiteSchema = generateWebsiteSchema();
  const itemListSchema = generateAppsItemListSchema(apps);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <Hero />
      <AppGrid />
      <Featured />
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-10 sm:px-12 sm:py-12 text-white">
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-emerald-500/30 blur-3xl" />
          <p className="relative text-xs font-bold uppercase tracking-wider text-emerald-300">Alat gratis · Free tool</p>
          <h2 className="relative mt-3 font-display text-2xl sm:text-3xl font-bold max-w-2xl">
            Buat lembar latihan matematika anak, siap cetak dalam hitungan detik
          </h2>
          <p className="relative mt-3 max-w-2xl text-slate-300 leading-relaxed">
            Penjumlahan, pengurangan, perkalian, dan pembagian, lengkap dengan kunci jawaban. Gratis, tanpa daftar, bisa disimpan sebagai PDF.
          </p>
          <Link
            href="/en/tools/math-worksheet-generator/"
            className="relative mt-6 inline-flex items-center justify-center min-h-[44px] px-6 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
          >
            Coba Math Worksheet Generator
          </Link>
        </div>
      </section>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <BuyingGuides lang="id" />
      </div>
      <About />
    </>
  );
}
