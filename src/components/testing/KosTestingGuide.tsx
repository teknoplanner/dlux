"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ExternalLink,
  Globe,
  HelpCircle,
  Info,
  Mail,
  ShieldCheck,
  Smartphone,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Users,
} from "lucide-react";

const LINKS = {
  googleGroup: "https://groups.google.com/g/kos-warisan-simulator",
  playStoreAndroid:
    "https://play.google.com/store/apps/details?id=com.koswarisan.simulator",
  playStoreWeb:
    "https://play.google.com/apps/testing/com.koswarisan.simulator",
  pageUrl: "https://dluckyx.cloud/kos-warisan-testing/",
};

type Lang = "id" | "en";

const COPY = {
  id: {
    back: "Kembali ke Beranda",
    badge: "CLOSED TESTING RESMI · GOOGLE PLAY",
    title: "Panduan Ikut Closed Testing KOS Warisan Simulator",
    subtitle:
      "Coba mainkan game simulasi juragan kos 3D lebih awal langsung dari Google Play Store resmi. Cukup 3 menit lewat 4 langkah mudah di bawah ini.",
    ctaGroup: "1. Gabung Google Group",
    ctaWeb: "2. Aktifkan Akses Tester (Web)",
    ctaAndroid: "3. Download di Play Store",
    emailWarningTitle: "Penting sebelum mulai:",
    emailWarningBody:
      "Gunakan akun Google (Gmail) yang SAMA persis saat bergabung ke Google Group dan yang aktif di aplikasi Google Play Store di HP Android kamu.",
    checklistTitle: "Progres Langkah Kamu",
    checklistDone: "selesai",
    stepsHeading: "4 Langkah Mudah Bergabung",
    stepsSub:
      "Ikuti urutannya dari 1 sampai 4. Kamu bisa mencentang setiap langkah yang sudah dilakukan.",
    steps: [
      {
        id: "step-1",
        num: "01",
        title: "Gabung ke Google Group Resmi",
        desc: "Buka halaman Google Group KOS Warisan Simulator, pastikan kamu login memakai Gmail yang sama dengan Play Store di HP, lalu klik tombol \"Gabung ke grup\" (Join group).",
        tip: "Kenapa harus gabung group dulu? Google Play menggunakan daftar anggota Google Group ini untuk membuka izin akses unduh Closed Testing secara otomatis.",
        ctaLabel: "Buka Google Group",
        ctaHref: LINKS.googleGroup,
        accent: "emerald",
      },
      {
        id: "step-2",
        num: "02",
        title: "Aktifkan Status Tester (Opt-In)",
        desc: "Setelah resmi masuk grup, buka tautan pendaftaran tester di web lalu tekan tombol \"Jadi Penguji\" (Become a tester). Tunggu 1–2 menit jika halaman belum langsung berubah.",
        tip: "Langkah ini memastikan akun Google kamu terdaftar sebagai penguji resmi sehingga tombol Instal muncul di Play Store.",
        ctaLabel: "Buka Halaman Opt-In Web",
        ctaHref: LINKS.playStoreWeb,
        accent: "sky",
      },
      {
        id: "step-3",
        num: "03",
        title: "Unduh & Instal dari Google Play Store",
        desc: "Ketuk tombol Download di Play Store di bawah untuk membuka halaman aplikasi resmi di HP Android kamu, lalu tekan Instal seperti aplikasi biasa.",
        tip: "Jika masih muncul tulisan \"Item tidak ditemukan\", pastikan akun Play Store di HP sama dengan akun yang bergabung ke Google Group, lalu coba buka ulang 1–2 menit kemudian.",
        ctaLabel: "Download di Google Play",
        ctaHref: LINKS.playStoreAndroid,
        accent: "amber",
      },
      {
        id: "step-4",
        num: "04",
        title: "Mainkan & Pertahankan Minimal 14 Hari",
        desc: "Buka game, nikmati dunia Pondok Sukamulya, dan biarkan game tetap terpasang setidaknya 14 hari sambil mencoba update terbaru. Jika menemukan bug atau ide fitur, kamu bisa kirim di Google Group.",
        tip: "Google Play mensyaratkan penguji aktif selama 14 hari berturut-turut agar game indie bisa lolos ke rilis publik penuh. Dukunganmu sangat berarti!",
        ctaLabel: "Kirim Masukan di Google Group",
        ctaHref: LINKS.googleGroup,
        accent: "violet",
      },
    ],
    compareHeading: "Alasan Bergabung vs. Tidak Bergabung",
    compareSub:
      "Kami ingin kamu bergabung dengan nyaman dan sadar penuh. Berikut pertimbangan jujur sebelum memutuskan ikut Closed Testing.",
    joinTitle: "Alasan Sebaiknya Bergabung",
    joinBadge: "KEUNTUNGAN TESTER",
    joinReasons: [
      {
        title: "Akses Lebih Awal (Early Access) 100% Gratis",
        body: "Mainkan KOS Warisan Simulator lebih dulu sebelum dibuka untuk umum di Google Play Store.",
      },
      {
        title: "Resmi & Aman Lewat Google Play Store",
        body: "Tidak perlu mengunduh file APK dari luar. Semua file diperiksa oleh Google Play Protect dan mendapat update otomatis.",
      },
      {
        title: "Progres Tersimpan Aman di Cloud",
        body: "Dengan Google Play Games, data permainan, pencapaian, dan skor peringkatmu tersimpan aman dan berlanjut ke versi rilis penuh.",
      },
      {
        title: "Ikut Membentuk Kualitas Game",
        body: "Saran tampilan, keseimbangan ekonomi kos, hingga laporan bug kamu langsung dibaca dan diperbaiki oleh developer.",
      },
      {
        title: "Bebas Keluar Kapan Saja",
        body: "Tidak ada ikatan atau biaya. Kamu bisa berhenti menjadi tester dan keluar dari Google Group kapan pun diinginkan.",
      },
    ],
    skipTitle: "Kapan Sebaiknya Tidak Bergabung",
    skipBadge: "PERTIMBANGAN JUJUR",
    skipReasons: [
      {
        title: "Tidak Ingin Menemui Bug Minor",
        body: "Karena masih tahap Closed Testing, sesekali mungkin masih ada penyesuaian UI, teks, atau balancing yang diperbaiki lewat update berkala.",
      },
      {
        title: "Enggan Menggunakan Akun Gmail yang Sama",
        body: "Sistem Google Play mewajibkan email yang masuk Google Group sama dengan akun Play Store di HP. Jika berbeda, akses unduh tidak akan terbuka.",
      },
      {
        title: "Penyimpanan HP Sedang Sangat Penuh",
        body: "Game membutuhkan ruang sekitar ~100 MB dan sangat membantu jika tidak langsung di-uninstall selama masa uji 14 hari.",
      },
      {
        title: "Lebih Nyaman Menunggu Versi Final Publik",
        body: "Jika kamu hanya ingin bermain saat game sudah 100% rilis publik tanpa tahap uji coba, tidak masalah sama sekali untuk menunggu rilis resminya.",
      },
    ],
    faqHeading: "Pertanyaan yang Sering Ditanyakan",
    faqs: [
      {
        q: "Kenapa saat klik link Play Store muncul \"Item tidak ditemukan\" atau \"URL tidak ditemukan\"?",
        a: "Biasanya terjadi karena dua hal: (1) kamu belum klik \"Gabung ke grup\" di Google Group, atau (2) email yang login di browser saat gabung grup berbeda dengan email yang aktif di aplikasi Google Play Store HP kamu. Samakan akun Google keduanya, tunggu 1–2 menit, lalu buka ulang linknya.",
      },
      {
        q: "Apakah gabung Google Group bakal bikin inbox Gmail penuh spam?",
        a: "Tidak. Grup ini khusus untuk akses Closed Testing dan pengumuman update penting KOS Warisan Simulator. Kamu juga bisa mengatur preferensi email di Google Group menjadi \"Jangan kirim email\" (No email) tanpa kehilangan status tester.",
      },
      {
        q: "Apakah aman untuk HP Android dan akun Google saya?",
        a: "Sangat aman. Proses unduh dan instalasi dilakukan 100% melalui Google Play Store resmi dengan perlindungan Google Play Protect, sama seperti mengunduh game biasa.",
      },
      {
        q: "Bagaimana cara berhenti menjadi tester nanti?",
        a: "Buka halaman Opt-In Web (play.google.com/apps/testing/com.koswarisan.simulator), pilih \"Keluar dari program\" (Leave the program), lalu kamu juga bisa meninggalkan Google Group kapan saja.",
      },
    ],
    shareTitle: "Bagikan Panduan Ini ke Teman",
    shareDesc:
      "Punya teman yang suka game simulasi santai khas Indonesia? Bagikan halaman ini agar mereka juga bisa ikut jadi tester awal.",
    copyPage: "Salin Link Panduan",
    copyGroup: "Salin Link Group",
    copied: "Tersalin!",
    needHelp: "Butuh bantuan langsung dari developer?",
    contactBtn: "Hubungi D Lucky X",
    doneBtn: "Sudah selesai",
    markBtn: "Tandai selesai",
  },
  en: {
    back: "Back to Home",
    badge: "OFFICIAL CLOSED TESTING · GOOGLE PLAY",
    title: "How to Join KOS Warisan Simulator Closed Testing",
    subtitle:
      "Play our 3D Indonesian boarding-house simulator early directly from the official Google Play Store. It only takes 3 minutes with the 4 simple steps below.",
    ctaGroup: "1. Join Google Group",
    ctaWeb: "2. Become a Tester (Web)",
    ctaAndroid: "3. Download on Play Store",
    emailWarningTitle: "Important before you start:",
    emailWarningBody:
      "Make sure you use the EXACT SAME Google (Gmail) account to join the Google Group and inside the Google Play Store app on your Android phone.",
    checklistTitle: "Your Progress",
    checklistDone: "completed",
    stepsHeading: "4 Simple Steps to Join",
    stepsSub:
      "Follow steps 1 through 4 in order. You can check off each step as you go.",
    steps: [
      {
        id: "step-1",
        num: "01",
        title: "Join the Official Google Group",
        desc: "Open the KOS Warisan Simulator Google Group, sign in with the same Gmail account used on your phone's Play Store, and click \"Join group\".",
        tip: "Why join the group first? Google Play checks membership in this Google Group to automatically unlock Closed Testing access for your account.",
        ctaLabel: "Open Google Group",
        ctaHref: LINKS.googleGroup,
        accent: "emerald",
      },
      {
        id: "step-2",
        num: "02",
        title: "Opt In as a Tester (Web)",
        desc: "After joining the group, open the Play Store web opt-in link and tap \"Become a tester\". Wait 1–2 minutes if access takes a moment to sync.",
        tip: "Opting in registers your account as an official tester so the Install button appears on Google Play.",
        ctaLabel: "Open Web Opt-In",
        ctaHref: LINKS.playStoreWeb,
        accent: "sky",
      },
      {
        id: "step-3",
        num: "03",
        title: "Download & Install from Google Play",
        desc: "Tap the Download on Google Play button below to open the official store listing on your Android device, then tap Install as usual.",
        tip: "If you see \"Item not found\", double-check that your Play Store account matches the Gmail account you used to join the Google Group, then retry after 1–2 minutes.",
        ctaLabel: "Download on Google Play",
        ctaHref: LINKS.playStoreAndroid,
        accent: "amber",
      },
      {
        id: "step-4",
        num: "04",
        title: "Play & Keep Installed for 14 Days",
        desc: "Explore Pondok Sukamulya, try out updates, and keep the game installed for at least 14 days. Feel free to share bug reports or suggestions in the Google Group.",
        tip: "Google Play requires active closed testers for 14 consecutive days before an indie game can launch publicly. Your support makes a huge difference!",
        ctaLabel: "Share Feedback in Group",
        ctaHref: LINKS.googleGroup,
        accent: "violet",
      },
    ],
    compareHeading: "Reasons to Join vs. Reasons to Skip",
    compareSub:
      "We believe in full transparency so you can decide comfortably whether Closed Testing is right for you.",
    joinTitle: "Why You Should Join",
    joinBadge: "TESTER BENEFITS",
    joinReasons: [
      {
        title: "100% Free Early Access",
        body: "Play KOS Warisan Simulator ahead of the public launch directly from Google Play.",
      },
      {
        title: "Safe & Official via Google Play Store",
        body: "No external APK sideloading needed. Every build is scanned by Google Play Protect with automatic updates.",
      },
      {
        title: "Cloud Save Carries Forward",
        body: "With Google Play Games sign-in, your progress, achievements, and leaderboard scores stay safe as the game updates.",
      },
      {
        title: "Shape the Final Game",
        body: "Your feedback on UI, gameplay balance, and bugs goes straight to the developer for upcoming updates.",
      },
      {
        title: "Leave Anytime, Zero Commitment",
        body: "You can opt out of testing and leave the Google Group whenever you want at no cost.",
      },
    ],
    skipTitle: "When You Might Want to Skip",
    skipBadge: "HONEST CONSIDERATIONS",
    skipReasons: [
      {
        title: "You Prefer Zero Minor Bugs",
        body: "Closed testing builds are actively polished, so you may occasionally encounter small UI tweaks or balance updates.",
      },
      {
        title: "You Don't Want to Match Your Play Store Gmail",
        body: "Google Play requires the exact same Google account in both the Google Group and Play Store to unlock the download link.",
      },
      {
        title: "Your Phone Storage Is Almost Full",
        body: "The game takes ~100 MB and works best for testing when kept installed during the 14-day testing window.",
      },
      {
        title: "You Prefer Waiting for Full Public Launch",
        body: "If you'd rather play only once public launch arrives, there's zero pressure — you can wait for the full release.",
      },
    ],
    faqHeading: "Frequently Asked Questions",
    faqs: [
      {
        q: "Why does the Play Store link say \"Item not found\" or \"URL not found\"?",
        a: "This usually happens if you haven't clicked \"Join group\" yet, or if the Gmail account signed into your browser is different from the active account in your Android Play Store app. Make sure both use the same Gmail, wait 1–2 minutes, and try again.",
      },
      {
        q: "Will joining the Google Group flood my inbox with spam?",
        a: "No. The group is strictly for Closed Testing access and important game updates. You can also set your Google Group subscription preference to \"No email\" without losing tester access.",
      },
      {
        q: "Is this safe for my Android device and Google account?",
        a: "Yes. Everything is downloaded and updated 100% through the official Google Play Store protected by Google Play Protect.",
      },
      {
        q: "How do I leave the Closed Testing program later?",
        a: "Visit the Web Opt-In page (play.google.com/apps/testing/com.koswarisan.simulator), click \"Leave the program\", and optionally leave the Google Group anytime.",
      },
    ],
    shareTitle: "Share This Guide with Friends",
    shareDesc:
      "Know someone who enjoys cozy simulation games? Share this guide so they can join the early testing too.",
    copyPage: "Copy Guide Link",
    copyGroup: "Copy Group Link",
    copied: "Copied!",
    needHelp: "Need direct help from the developer?",
    contactBtn: "Contact D Lucky X",
    doneBtn: "Completed",
    markBtn: "Mark done",
  },
};

export function KosTestingGuide() {
  const [lang, setLang] = useState<Lang>("id");
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const t = COPY[lang];
  const doneCount = Object.values(checked).filter(Boolean).length;
  const progressPct = Math.round((doneCount / t.steps.length) * 100);

  const toggleStep = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // ignore clipboard errors on restricted contexts
    }
  };

  const accentClasses: Record<
    string,
    { badge: string; btn: string; border: string }
  > = {
    emerald: {
      badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
      btn: "bg-emerald-600 hover:bg-emerald-700 text-white",
      border: "border-emerald-200",
    },
    sky: {
      badge: "bg-sky-50 text-sky-800 border-sky-200",
      btn: "bg-sky-600 hover:bg-sky-700 text-white",
      border: "border-sky-200",
    },
    amber: {
      badge: "bg-amber-50 text-amber-900 border-amber-200",
      btn: "bg-amber-600 hover:bg-amber-700 text-white",
      border: "border-amber-200",
    },
    violet: {
      badge: "bg-violet-50 text-violet-800 border-violet-200",
      btn: "bg-violet-600 hover:bg-violet-700 text-white",
      border: "border-violet-200",
    },
  };

  return (
    <div className="pt-20 sm:pt-24 md:pt-28 pb-20 sm:pb-24 bg-[#fafaf9] min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Navigation + Language Toggle */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.back}
          </Link>

          <div
            className="inline-flex items-center rounded-xl bg-white border border-slate-200 p-1 shadow-2xs"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => setLang("id")}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                lang === "id"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                lang === "en"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              EN
            </button>
          </div>
        </div>

        {/* Hero Card */}
        <section className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden mb-8">
          <div className="relative h-44 sm:h-56 w-full bg-slate-900 overflow-hidden">
            <img
              src="/images/kos-warisan/banner.jpg"
              alt="KOS Warisan Simulator Closed Testing Banner"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-transparent" />
            <div className="absolute bottom-4 left-4 sm:left-6 right-4 flex items-end gap-4">
              <img
                src="/images/kos-warisan/icon.png"
                alt="KOS Warisan Simulator Icon"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 border-white shadow-lg bg-amber-950 shrink-0"
              />
              <div className="min-w-0 pb-0.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/95 text-white text-[11px] font-bold tracking-wide uppercase mb-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  {t.badge}
                </span>
                <p className="text-white font-display font-bold text-lg sm:text-xl truncate">
                  KOS Warisan Simulator
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="space-y-2.5">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-display text-slate-900 leading-tight">
                {t.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {t.subtitle}
              </p>
            </div>

            {/* Quick Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <a
                href={LINKS.googleGroup}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition-colors"
              >
                <Users className="w-4 h-4 shrink-0" />
                <span>{t.ctaGroup}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80 shrink-0" />
              </a>

              <a
                href={LINKS.playStoreWeb}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm shadow-sm transition-colors"
              >
                <Globe className="w-4 h-4 shrink-0" />
                <span>{t.ctaWeb}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80 shrink-0" />
              </a>

              <a
                href={LINKS.playStoreAndroid}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-sm transition-colors"
              >
                <Smartphone className="w-4 h-4 shrink-0" />
                <span>{t.ctaAndroid}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80 shrink-0" />
              </a>
            </div>

            {/* Crucial Same-Email Callout */}
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950">
              <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-sm leading-relaxed">
                <strong className="font-bold">{t.emailWarningTitle}</strong>{" "}
                {t.emailWarningBody}
              </div>
            </div>
          </div>
        </section>

        {/* Progress Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-2xs mb-8">
          <div className="flex items-center justify-between text-sm font-semibold text-slate-800 mb-2">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              {t.checklistTitle}
            </span>
            <span className="text-emerald-700 font-bold">
              {doneCount}/{t.steps.length} {t.checklistDone} ({progressPct}%)
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* 4-Step Guide */}
        <section className="mb-12">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900">
              {t.stepsHeading}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              {t.stepsSub}
            </p>
          </div>

          <div className="space-y-4">
            {t.steps.map((step) => {
              const isDone = !!checked[step.id];
              const style = accentClasses[step.accent];
              return (
                <div
                  key={step.id}
                  className={`bg-white rounded-2xl border p-5 sm:p-6 shadow-2xs transition-all ${
                    isDone
                      ? "border-emerald-300 bg-emerald-50/30"
                      : "border-slate-200"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                    {/* Step Number */}
                    <div
                      className={`w-12 h-12 rounded-2xl border flex items-center justify-center font-display font-extrabold text-lg shrink-0 ${
                        isDone
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : style.badge
                      }`}
                    >
                      {isDone ? <Check className="w-6 h-6" /> : step.num}
                    </div>

                    <div className="flex-1 min-w-0 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-lg sm:text-xl font-bold font-display text-slate-900">
                          {step.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => toggleStep(step.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                            isDone
                              ? "bg-emerald-600 text-white border-emerald-600"
                              : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {isDone ? t.doneBtn : t.markBtn}
                        </button>
                      </div>

                      <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                        {step.desc}
                      </p>

                      <p className="text-xs sm:text-sm text-slate-500 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2.5 leading-relaxed">
                        {step.tip}
                      </p>

                      <div className="pt-1">
                        <a
                          href={step.ctaHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${style.btn}`}
                        >
                          <span>{step.ctaLabel}</span>
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Reasons to Join vs. Not Join */}
        <section className="mb-12">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900">
              {t.compareHeading}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              {t.compareSub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Join Card */}
            <div className="bg-white border border-emerald-200 rounded-2xl p-6 shadow-sm space-y-5">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold uppercase tracking-wider">
                  <ThumbsUp className="w-3.5 h-3.5" />
                  {t.joinBadge}
                </span>
                <h3 className="text-xl font-extrabold font-display text-slate-900">
                  {t.joinTitle}
                </h3>
              </div>

              <ul className="space-y-4">
                {t.joinReasons.map((item) => (
                  <li key={item.title} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {item.title}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-0.5">
                        {item.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Skip / Honest Considerations Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-bold uppercase tracking-wider">
                  <ThumbsDown className="w-3.5 h-3.5" />
                  {t.skipBadge}
                </span>
                <h3 className="text-xl font-extrabold font-display text-slate-900">
                  {t.skipTitle}
                </h3>
              </div>

              <ul className="space-y-4">
                {t.skipReasons.map((item) => (
                  <li key={item.title} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                      !
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {item.title}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-0.5">
                        {item.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* FAQ / Troubleshooting */}
        <section className="mb-12">
          <div className="flex items-center gap-2.5 mb-5">
            <HelpCircle className="w-6 h-6 text-slate-800" />
            <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900">
              {t.faqHeading}
            </h2>
          </div>

          <div className="space-y-3">
            {t.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 p-5 text-left font-bold text-sm sm:text-base text-slate-900 hover:bg-slate-50 transition-colors"
                    aria-expanded={isOpen}
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-0 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                      <p className="pt-3">{faq.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Share & Support Footer Card */}
        <section className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-xl sm:text-2xl font-extrabold font-display">
                {t.shareTitle}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                {t.shareDesc}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => handleCopy("page", LINKS.pageUrl)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition-colors"
              >
                {copiedKey === "page" ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                {copiedKey === "page" ? t.copied : t.copyPage}
              </button>

              <button
                type="button"
                onClick={() => handleCopy("group", LINKS.googleGroup)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/15 transition-colors"
              >
                {copiedKey === "group" ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                {copiedKey === "group" ? t.copied : t.copyGroup}
              </button>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-300">
            <span>{t.needHelp}</span>
            <Link
              href="/contact/"
              className="inline-flex items-center gap-2 font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <Mail className="w-4 h-4" />
              {t.contactBtn}
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
