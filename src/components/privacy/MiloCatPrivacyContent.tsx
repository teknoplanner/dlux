import React from "react";
import { ShieldCheck, Mail } from "lucide-react";
import { AppItem, developer } from "@/data/apps";

interface MiloCatPrivacyContentProps {
  app: AppItem;
}

export const MiloCatPrivacyContent: React.FC<MiloCatPrivacyContentProps> = ({ app }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 shadow-sm space-y-9 text-slate-800 text-sm leading-relaxed">
      {/* Header */}
      <div className="border-b border-slate-100 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 mb-3">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          Official Privacy Policy
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900">
          Privacy Policy for Milo Cat Adventure
        </h1>
        <p className="text-xs text-slate-500 mt-2">
          Effective Date: December 25, 2026 • Application: {app.name} ({app.packageId})
        </p>
        <p className="text-slate-700 text-sm sm:text-base leading-relaxed mt-4">
          <strong>{developer.name}</strong> (&quot;Developer&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) built the <strong>Milo Cat Adventure</strong> app as a Free app. This SERVICE is provided by {developer.name} at no cost and is intended for use as is.
        </p>
        <p className="text-slate-700 text-sm leading-relaxed mt-2">
          This Privacy Policy explains how we handle data when you play Milo Cat Adventure on Android devices. By using our Service, you agree to the collection and use of information in relation to this policy.
        </p>
      </div>

      {/* Section 1 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">1</span>
          Information Collection and Use
        </h2>
        <p className="text-slate-700">
          The app has no account or sign-in and does not ask for your name, email address, or phone number. We do not run servers that collect your data. Game progress and settings are stored on your device.
        </p>
        <p className="text-slate-700">
          The third-party services in Sections 2 and 3 do collect data through the app.
        </p>
      </section>

      {/* Section 2 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">2</span>
          Advertising
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
          <li><strong>Ads:</strong> The app shows ads through Google AdMob, with Unity Ads as a mediation partner. To show, limit, and measure ads and to prevent fraud, these partners may collect and share your advertising ID and other device identifiers, IP address (which can indicate approximate location), device and app information, and how you interact with ads. Ads may be personalized, depending on your choices and location.</li>
          <li><strong>Consent:</strong> Where Google requires it, such as in the European Economic Area, the United Kingdom, and Switzerland, the app uses Google&apos;s consent tool at startup to ask for your advertising choice.</li>
        </ul>
      </section>

      {/* Section 3 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">3</span>
          Analytics
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
          <li><strong>Analytics:</strong> The app includes Google Analytics for Firebase, which starts when the app opens. It collects app usage events, device and app information, and an app instance identifier. It may also use the advertising ID.</li>
        </ul>
        <p className="text-slate-700">
          We do not add a crash-reporting SDK.
        </p>
        <p className="text-slate-700">
          Partner policies:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
          <li><a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">Google Privacy Policy</a></li>
          <li><a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">How Google uses data from partner apps</a></li>
          <li><a href="https://firebase.google.com/support/privacy" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">Privacy and Security in Firebase</a></li>
          <li><a href="https://unity.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">Unity Privacy Policy</a></li>
        </ul>
      </section>

      {/* Section 4 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">4</span>
          Your Choices
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
          <li><strong>Changing your consent choice:</strong> The app does not currently have a button to reopen the consent form. Clearing the app&apos;s storage in your Android settings resets the choice, but it also deletes game progress stored on the device.</li>
          <li><strong>Advertising ID:</strong> You can reset or delete your advertising ID in your Android device settings under Privacy &gt; Ads.</li>
          <li><strong>Game data:</strong> You can reset your progress in the app settings, or remove it by clearing the app&apos;s storage or uninstalling the app.</li>
        </ul>
      </section>

      {/* Section 5 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">5</span>
          Children&apos;s Privacy
        </h2>
        <p className="text-slate-700">
          The app is not directed at children under the age of 13, and we do not knowingly collect personal information from them. The partners in Sections 2 and 3 may process device identifiers. If you believe a child has provided personal information, contact us and we will help.
        </p>
      </section>

      {/* Section 6 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">6</span>
          Changes to This Privacy Policy
        </h2>
        <p className="text-slate-700">
          We may update our Privacy Policy from time to time. Thus, you are advised to review this page periodically for any changes. We will notify you of any changes by posting the new Privacy Policy on this page.
        </p>
      </section>

      {/* Section 7 */}
      <section className="space-y-3.5 pt-4 border-t border-slate-100">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">7</span>
          Contact Us
        </h2>
        <p className="text-slate-700">
          If you have any questions or suggestions about our Privacy Policy, do not hesitate to contact us at:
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
