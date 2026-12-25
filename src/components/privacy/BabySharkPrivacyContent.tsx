import React from "react";
import { ShieldCheck, Mail } from "lucide-react";
import { AppItem, developer } from "@/data/apps";

interface BabySharkPrivacyContentProps {
  app: AppItem;
}

export const BabySharkPrivacyContent: React.FC<BabySharkPrivacyContentProps> = ({ app }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 shadow-sm space-y-9 text-slate-800 text-sm leading-relaxed">
      {/* Header */}
      <div className="border-b border-slate-100 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 mb-3">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          Privacy Policy for Families
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900">
          Privacy Policy: Shark Smart Alphabet
        </h1>
        <p className="text-xs text-slate-500 mt-2">
          Last updated: December 25, 2026 • Application: {app.name} ({app.packageId})
        </p>
        <p className="text-slate-700 text-sm sm:text-base leading-relaxed mt-4">
          Thank you for using <strong>Shark Smart Alphabet</strong> (&quot;the App&quot;). The App is developed and published by <strong>{developer.name}</strong>. Your privacy is very important to us. This App is designed for children and families. This policy explains what data the App and its partners handle.
        </p>
      </div>

      {/* Section 1 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">1</span>
          Children&apos;s Privacy
        </h2>
        <p className="text-slate-700">
          The App is made for children, so its ad requests carry these settings:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
          <li>Ads are requested as child-directed and for users under the age of consent.</li>
          <li>Ads are requested as non-personalized.</li>
          <li>The maximum ad content rating is set to G (general audiences).</li>
        </ul>
        <p className="text-slate-700">
          The App does not ask children to type in a name, email address, or phone number, and it does not ask for photos, voice recordings, or location. If you believe a child has provided personal information, contact us and we will help.
        </p>
      </section>

      {/* Section 2 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">2</span>
          Information the App Handles
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
          <li><strong>Game progress:</strong> Levels, scores, items, and settings are stored on the device.</li>
          <li><strong>Google Play Games:</strong> The App tries to sign in to Google Play Games when it starts. Playing does not require it, and you can sign out in the App settings. When signed in, the App shows the Play Games display name and picture, saves progress to the player&apos;s Google account, and submits scores to a Google Play Games leaderboard. Google handles this data under its own policy.</li>
          <li><strong>Purchases:</strong> The optional Remove Ads purchase is processed by Google Play. We receive only the purchase status, never your payment details.</li>
          <li><strong>Letter sounds:</strong> Letters and words are spoken by the text-to-speech engine installed on the device. The App does not record audio.</li>
        </ul>
      </section>

      {/* Section 3 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">3</span>
          How We Use Information
        </h2>
        <p className="text-slate-700">
          Game progress and Play Games data are used to run the game, restore progress, and show the leaderboard. We do not run our own servers that collect player data, and we do not sell it.
        </p>
      </section>

      {/* Section 4 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">4</span>
          Advertisements
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
          <li><strong>Partners:</strong> The App shows ads through Google AdMob, with Unity Ads as a mediation partner. To show, limit, and measure ads and to prevent fraud, these partners may collect and share device identifiers, IP address (which can indicate approximate location), device and app information, and how you interact with ads.</li>
          <li><strong>No consent form:</strong> The App does not show a personalized-ads consent form, because it requests only non-personalized, child-directed ads.</li>
          <li><strong>Removing ads:</strong> After the Remove Ads purchase, the App stops showing ads.</li>
        </ul>
      </section>

      {/* Section 5 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">5</span>
          Third-Party Services
        </h2>
        <p className="text-slate-700">
          The App uses Google AdMob, Unity Ads, Google Play Games, and Google Play Billing. We have not added an analytics or crash-reporting service.
        </p>
        <p className="text-slate-700">
          Partner policies:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
          <li><a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">Google Privacy Policy</a></li>
          <li><a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">How Google uses data from partner apps</a></li>
          <li><a href="https://unity.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">Unity Privacy Policy</a></li>
        </ul>
      </section>

      {/* Section 6 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">6</span>
          Data Security
        </h2>
        <p className="text-slate-700">
          Progress is kept in the App&apos;s storage on the device and, when signed in, in the player&apos;s Google account. No method of electronic storage or transmission is completely secure.
        </p>
      </section>

      {/* Section 7 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">7</span>
          Parents and Guardians
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
          <li>You can reset progress in the App settings, or remove data on the device by clearing the App&apos;s storage or uninstalling it.</li>
          <li>You can manage or delete Play Games data in your Google Play Games settings.</li>
          <li>You can contact us with any question or request about your child&apos;s privacy.</li>
        </ul>
      </section>

      {/* Section 8 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">8</span>
          Changes to This Privacy Policy
        </h2>
        <p className="text-slate-700">
          We may update this Privacy Policy from time to time. Any changes will be posted on this page with an updated revision date. Continued use of the App indicates acceptance of the updated policy.
        </p>
      </section>

      {/* Section 9 */}
      <section className="space-y-3.5 pt-4 border-t border-slate-100">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">9</span>
          Contact Us
        </h2>
        <p className="text-slate-700">
          If you have any questions or concerns about this Privacy Policy, please contact us:
        </p>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 inline-flex flex-col sm:flex-row items-start sm:items-center gap-3 text-slate-900 text-xs sm:text-sm font-medium">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-emerald-600" />
            <span>{developer.email}</span>
          </div>
          <span className="hidden sm:inline text-slate-300">•</span>
          <div className="text-slate-700">
            Developer: <strong>{developer.name}</strong>
          </div>
          <span className="hidden sm:inline text-slate-300">•</span>
          <div className="text-slate-700">
            App: <strong>{app.name}</strong> (<code className="font-mono">{app.packageId}</code>)
          </div>
        </div>
      </section>
    </div>
  );
};
