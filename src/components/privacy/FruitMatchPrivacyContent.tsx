import React from "react";
import { ShieldCheck, Mail } from "lucide-react";
import { AppItem, developer } from "@/data/apps";

interface FruitMatchPrivacyContentProps {
  app: AppItem;
}

export const FruitMatchPrivacyContent: React.FC<FruitMatchPrivacyContentProps> = ({ app }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 shadow-sm space-y-9 text-slate-800 text-sm leading-relaxed">
      {/* Header */}
      <div className="border-b border-slate-100 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-800 mb-3">
          <ShieldCheck className="w-4 h-4 text-amber-600" />
          Official Privacy Policy
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900">
          Privacy Policy for Fruit Match Game
        </h1>
        <p className="text-xs text-slate-500 mt-2">
          Effective Date: December 25, 2026 • Application: {app.name} ({app.packageId})
        </p>
        <p className="text-slate-700 text-sm sm:text-base leading-relaxed mt-4">
          Fruit Match Game (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) is committed to protecting your privacy. This Privacy Policy explains what data the game and its partners handle.
        </p>
      </div>

      {/* Section 1 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center text-xs font-bold">1</span>
          Information the Game Handles
        </h2>
        <p className="text-slate-700">
          The game does not ask you to type in your name, email address, or phone number, and we do not run our own servers that collect your data.
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
          <li><strong>Game progress:</strong> Level, coins, score, and settings are stored on your device.</li>
          <li><strong>Google Play Games:</strong> Signing in is optional. If you are signed in, the app shows your Play Games display name and saves your game progress to your Google account, and it submits your score to a leaderboard. Google handles this data under its own policy.</li>
        </ul>
      </section>

      {/* Section 2 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center text-xs font-bold">2</span>
          How Information Is Used
        </h2>
        <p className="text-slate-700">
          Game progress and Play Games data are used to run the game, restore your progress, and show the leaderboard. Analytics data helps us understand how the game is used. Advertising data is used as described in Section 3.
        </p>
      </section>

      {/* Section 3 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center text-xs font-bold">3</span>
          Advertising and Analytics
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
          <li><strong>Ads:</strong> The game shows ads through Google AdMob, with Unity Ads as a mediation partner. To show, limit, and measure ads and to prevent fraud, these partners may collect and share your advertising ID and other device identifiers, IP address (which can indicate approximate location), device and app information, and how you interact with ads.</li>
          <li><strong>Non-personalized ads:</strong> The game asks Google for non-personalized ads only. These requests can still use device identifiers, for example to limit how often you see an ad and to prevent fraud.</li>
          <li><strong>Consent:</strong> Where Google requires it, such as in the European Economic Area, the United Kingdom, and Switzerland, the app uses Google&apos;s consent tool at startup to ask for your advertising choice.</li>
          <li><strong>Analytics:</strong> The app includes Google Analytics for Firebase, which starts when the app opens. It collects app usage events, device and app information, and an app instance identifier. It may also use the advertising ID.</li>
        </ul>
        <p className="text-slate-700">
          We do not add a crash-reporting SDK.
        </p>
        <p className="text-slate-700">
          Partner policies:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
          <li><a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-amber-700 underline">Google Privacy Policy</a></li>
          <li><a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="text-amber-700 underline">How Google uses data from partner apps</a></li>
          <li><a href="https://firebase.google.com/support/privacy" target="_blank" rel="noopener noreferrer" className="text-amber-700 underline">Privacy and Security in Firebase</a></li>
          <li><a href="https://unity.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-amber-700 underline">Unity Privacy Policy</a></li>
        </ul>
      </section>

      {/* Section 4 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center text-xs font-bold">4</span>
          Children&apos;s Privacy
        </h2>
        <p className="text-slate-700">
          Fruit Match Game is designed for general audiences. We do not knowingly collect personal information from children under the age of 13. The partners in Section 3 may process device identifiers. If you believe a child has provided personal information, contact us and we will help.
        </p>
      </section>

      {/* Section 5 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center text-xs font-bold">5</span>
          Your Choices
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
          <li><strong>Changing your consent choice:</strong> The app does not currently have a button to reopen the consent form. Clearing the app&apos;s storage in your Android settings resets the choice, but it also deletes game progress stored on the device.</li>
          <li><strong>Advertising ID:</strong> You can reset or delete your advertising ID in your Android device settings under Privacy &gt; Ads.</li>
          <li><strong>Game data:</strong> You can remove data on the device by clearing the app&apos;s storage or uninstalling the game. You can manage Play Games data in your Google Play Games settings.</li>
        </ul>
      </section>

      {/* Section 6 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center text-xs font-bold">6</span>
          Data Security
        </h2>
        <p className="text-slate-700">
          Progress is kept in the game&apos;s storage on your device and, if you use Play Games, in your Google account. No method of data transmission or storage is completely secure.
        </p>
      </section>

      {/* Section 7 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center text-xs font-bold">7</span>
          Changes to This Privacy Policy
        </h2>
        <p className="text-slate-700">
          We may update this Privacy Policy periodically. When updated, the &quot;Effective Date&quot; at the top will be changed. We recommend checking this page occasionally to stay informed.
        </p>
      </section>

      {/* Section 8 */}
      <section className="space-y-3.5 pt-4 border-t border-slate-100">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center text-xs font-bold">8</span>
          Contact Us
        </h2>
        <p className="text-slate-700">
          If you have questions or concerns about this Privacy Policy, please contact us:
        </p>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 inline-flex flex-col sm:flex-row items-start sm:items-center gap-3 text-slate-900 text-xs sm:text-sm font-medium">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-amber-600" />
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
