import React from "react";
import { apps, developer } from "@/data/apps";
import { HeroArt } from "./HeroArt";

export const Hero: React.FC = () => {
  return (
    <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-emerald-50/70 via-[#fafaf9] to-[#fafaf9] pt-28 pb-14 sm:pt-32 sm:pb-20">
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 -right-32 h-[28rem] w-[28rem] rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-7">
          <p className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            Studio indie dari Indonesia
          </p>
          <h1 className="font-display font-bold tracking-tight text-slate-950 mt-5 text-4xl sm:text-6xl leading-[1.08]">
            Game kasual dan aplikasi harian untuk Android
          </h1>

          <p className="mt-5 max-w-xl text-base sm:text-lg text-slate-700 leading-relaxed">
            D Lucky X adalah studio independen dari Indonesia. Ada {apps.length} aplikasi di
            Google Play: game, aplikasi belajar anak, dan editor PDF yang bisa dipakai offline.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#apps"
              className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white shadow-md shadow-emerald-900/10 transition-colors text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              Lihat semua {apps.length} aplikasi
            </a>
            <a
              href={developer.playStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-xl border border-slate-300 bg-white/70 text-slate-900 hover:bg-white transition-colors text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              Buka halaman Google Play kami
            </a>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-slate-700">
            {["Gratis di Google Play", "Banyak yang bisa offline", "Ramah anak dan keluarga"].map((t) => (
              <li key={t} className="inline-flex items-center gap-2">
                <svg viewBox="0 0 20 20" className="h-4 w-4 text-emerald-600" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z" clipRule="evenodd" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5">
          <HeroArt />
        </div>
      </div>
    </section>
  );
};
