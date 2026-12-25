import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { apps, developer } from "@/data/apps";
import { generateBreadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Privacy Policy | D Lucky X Android Studio" },
  description: "Privacy policy for the dluckyx.cloud website (advertising, cookies, analytics) and for D Lucky X Android apps and games.",
  alternates: {
    canonical: `${developer.website}/privacy/`,
    languages: { "x-default": `${developer.website}/privacy/` },
  },
  openGraph: {
    title: "Privacy Policy | D Lucky X Android Studio",
    description: "Privacy policy for the dluckyx.cloud website (advertising, cookies, analytics) and for D Lucky X Android apps and games.",
    url: `${developer.website}/privacy/`,
    type: "website",
  },
};

export default function PrivacyPage() {
  const breadcrumbLd = generateBreadcrumbSchema([
    { name: "Home", url: `${developer.website}/` },
    { name: "Privacy Policy", url: `${developer.website}/privacy/` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <div className="pt-28 pb-24 bg-[#fafaf9]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center min-h-[44px] text-sm font-bold text-slate-700 hover:text-slate-950"
          >
            Back to Home
          </Link>
        </div>

        <header className="mb-12">
          <h1 className="font-display font-bold tracking-tight text-slate-950 text-4xl sm:text-5xl">Privacy Policy</h1>
          <p className="mt-3 text-slate-600">Last updated: December 11, 2026</p>
          <p className="mt-6 max-w-2xl text-lg text-slate-700 leading-relaxed">
            How this website (dluckyx.cloud) and the D Lucky X Android apps handle your data.
          </p>
        </header>

        <section aria-labelledby="summary" className="mb-14">
          <h2 id="summary" className="font-display font-bold text-2xl text-slate-950">How our apps handle your data</h2>
          <dl className="mt-5 grid md:grid-cols-2 gap-x-10 gap-y-6">
            <div>
              <dt className="font-bold text-slate-900">No data shared with third parties</dt>
              <dd className="mt-1 text-slate-700 leading-relaxed">The developer declares this app does not share user data with other companies or organizations.</dd>
            </div>
            <div>
              <dt className="font-bold text-slate-900">No data collected</dt>
              <dd className="mt-1 text-slate-700 leading-relaxed">The developer declares this app does not collect personal user data.</dd>
            </div>
            <div>
              <dt className="font-bold text-slate-900">On-device processing</dt>
              <dd className="mt-1 text-slate-700 leading-relaxed">Files, gameplay progress, and user preferences remain stored 100% locally on your smartphone.</dd>
            </div>
            <div>
              <dt className="font-bold text-slate-900">Play Families Policy</dt>
              <dd className="mt-1 text-slate-700 leading-relaxed">Our educational titles comply with Google Play Designed for Families and COPPA regulations.</dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="website" className="mb-14 space-y-3 text-slate-700 text-base leading-7">
          <h2 id="website" className="font-display font-bold text-2xl text-slate-950">This website: ads, cookies and analytics</h2>
          <p>
            dluckyx.cloud shows ads served by Google AdSense. Third-party vendors, including Google, use cookies to serve ads based on
            your previous visits to this website or other websites. Google&apos;s use of advertising cookies enables it and its partners
            to serve ads to you based on your visit to this site and other sites on the Internet.
          </p>
          <p>
            You can opt out of personalised advertising in{" "}
            <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-800 underline underline-offset-2">Google Ads Settings</a>, or opt out of
            some third-party vendors&apos; cookies at{" "}
            <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-800 underline underline-offset-2">aboutads.info</a>. Read{" "}
            <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-800 underline underline-offset-2">how Google uses information from sites that use its services</a>.
          </p>
          <p>
            We use Google Analytics to count visits and see which pages are read. It uses cookies and collects data such as pages
            viewed, approximate location and device type. We do not receive your name or email from it.
          </p>
          <p>
            Some pages link to products on Amazon and Shopee. If you buy through those links we may earn a commission at no extra cost
            to you. Those shops set their own cookies after you leave this site.
          </p>
          <p>
            The free tools under /en/tools/ run in your browser. Text and numbers you type into them are not sent to our server. The AI tools (marked AI) send your prompt or text to the free Pollinations.ai API to create the answer; we do not store it, and their own privacy policy applies to that request. Lookup and live data tools send only what the lookup needs (such as a city, a word, a VIN or a domain name) from your browser straight to a public data service, which also sees your IP address, as any website does. Each of those tools names its source. They are: Open-Meteo, ExchangeRate-API, Frankfurter, CoinGecko, Gold-API, USGS, NOAA, NHTSA, the World Bank, Wikipedia, Free Dictionary API, Datamuse, Crossref, Open Library, Open Food Facts, Nager.Date, AlAdhan, Zippopotam.us, Google Public DNS, RDAP domain registries, ipify, GeoJS, Have I Been Pwned, Radio Browser and the radio stations you play, TVmaze, Where the ISS at?, The Space Devs, Open Trivia DB, icanhazdadjoke and YouTube thumbnails. The password leak checker sends only the first five characters of a hash, never your password.
          </p>
          <p>
            If you choose My location, your rough coordinates go only to the service that needs them, such as the weather or prayer time service, and your last place is saved on your own device. Files you open in the image, audio and PDF tools stay on your device. Game scores, game settings and drafts such as a budget are also saved only in your browser.
          </p>
          <p>
            If you write to us through the contact form, we use your name and email only to reply.
          </p>
        </section>

        {/* Detailed Policy Text */}
        <div className="space-y-10 text-slate-700 text-base leading-7">
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900 font-display">1. Introduction</h2>
            <p>
              This Privacy Policy explains how <strong>{developer.name}</strong> (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) respects and protects user privacy across all Android applications and games published on the Google Play Store.
            </p>
            <p>
              We design our applications with privacy by default. We do not require user accounts, logins, or social profile connections to enjoy our games or use our productivity tools.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900 font-display">2. Children&apos;s Privacy (COPPA &amp; Google Play Families)</h2>
            <p>
              Protecting young learners is one of our highest priorities. Applications such as <em>Baby Shark ABC: Kids Learning</em> and <em>Monster Math: Brain Training</em> are designed for children and families. We strictly adhere to the <strong>Children&apos;s Online Privacy Protection Act (COPPA)</strong> and the <strong>Google Play Families Policy</strong>:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
              <li><strong>No Personal Information:</strong> We do not collect names, email addresses, phone numbers, photos, or precise GPS location data from children under the age of 13.</li>
              <li><strong>No Social Chat:</strong> Our children&apos;s apps do not contain open messaging, social feeds, or unmonitored multiplayer interactions.</li>
              <li><strong>Age-Appropriate Ads:</strong> Where advertisements are present, they are served exclusively through Google Play Families Self-Certified Ads SDKs, ensuring strict compliance with child protection standards.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900 font-display">3. Information We Do Not Collect</h2>
            <p>
              In accordance with our Google Play Data Safety filings, our apps do not collect or share:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
              <li>Personal identity information (names, email addresses, physical addresses).</li>
              <li>Financial or payment data (our financial tracker app stores ledgers purely on-device).</li>
              <li>Sensory hardware data (no camera, microphone, or sensor data collection).</li>
              <li>Contacts, phone logs, or SMS messages.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900 font-display">4. Permissions &amp; Local Storage</h2>
            <p>
              Our applications operate primarily offline and request only essential Android permissions required for basic local features:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
              <li><strong>Storage / Media:</strong> Used exclusively to open or save files selected directly by the user (such as offline PDF editing or local backup files). Files never leave the device.</li>
              <li><strong>Vibration (Haptics):</strong> Used to provide tactile feedback during arcade gameplay.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900 font-display">5. App-Specific Privacy Policies</h2>
            <p>
              View detailed policy specifications and Data Safety declarations for each individual release:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {apps.map((app) => (
                <Link
                  key={app.slug}
                  href={`/privacy/${app.slug}/`}
                  className="flex items-center justify-between gap-3 min-h-[44px] border-b border-slate-200 text-sm font-semibold text-slate-900 hover:text-emerald-800"
                >
                  <span className="truncate pr-2">{app.name}</span>
                  <span className="text-slate-400 shrink-0">&rarr;</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="space-y-3 pt-4 border-t border-slate-100">
            <h2 className="text-xl font-bold text-slate-900 font-display">6. Contact &amp; Questions</h2>
            <p>
              If you have any questions or requests regarding our Privacy Policy or data safety compliance, please contact our developer support team:
            </p>
            <p><a href={`mailto:${developer.email}`} className="font-bold text-emerald-800 underline underline-offset-4">{developer.email}</a></p>
          </section>
        </div>
      </div>
    </div>
    </>
  );
}
