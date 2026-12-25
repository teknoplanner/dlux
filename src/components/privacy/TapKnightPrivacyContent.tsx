import React from "react";
import { ShieldCheck, Mail, ExternalLink } from "lucide-react";
import { AppItem, developer } from "@/data/apps";

interface TapKnightPrivacyContentProps {
  app: AppItem;
}

const partners = [
  { name: "Google (AdMob ads and ad consent)", url: "https://policies.google.com/privacy" },
  { name: "How Google uses data from partner apps", url: "https://policies.google.com/technologies/partner-sites" },
  { name: "Google Play Games (sign-in, leaderboards, saved game)", url: "https://policies.google.com/privacy?hl=en" },
  { name: "Google Play (purchases)", url: "https://payments.google.com/payments/apis-secure/get_legal_document?ldt=privacynotice" },
  { name: "Unity (Unity Ads and game engine)", url: "https://unity.com/legal/game-player-and-app-user-privacy-policy" },
];

const Section: React.FC<{ n: number; title: string; children: React.ReactNode }> = ({ n, title, children }) => (
  <section className="space-y-3.5 text-slate-700">
    <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
      <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">{n}</span>
      {title}
    </h2>
    {children}
  </section>
);

const list = "list-disc pl-5 space-y-2";

export const TapKnightPrivacyContent: React.FC<TapKnightPrivacyContentProps> = ({ app }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 shadow-sm space-y-9 text-slate-800 text-sm leading-relaxed">
      <div className="border-b border-slate-100 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 mb-3">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          Official Privacy Policy
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900">Privacy Policy for {app.name}</h1>
        <p className="text-xs text-slate-500 mt-2">
          Last Updated: December 25, 2026 • Effective Date: December 25, 2026 • Application: {app.name} ({app.packageId})
        </p>
        <p className="text-slate-700 text-sm sm:text-base leading-relaxed mt-4">
          This policy explains what <strong>{app.name}</strong> (the &quot;game&quot;) stores and what it sends. The game is free, shows ads, and offers an optional purchase that removes them. You do not need to give your name, email address, or phone number to play.
        </p>
      </div>

      <Section n={1} title="What stays on your device">
        <p>
          Your game progress, the time you last played, your settings, and whether you own Remove Ads are saved on your device. We do not run servers that receive this data. If your phone&apos;s Android backup is switched on, Google may also keep a copy in your Google account backup.
        </p>
      </Section>

      <Section n={2} title="Google Play Games">
        <p>
          The game tries to sign you in with Google Play Games when it starts. If you are signed in, the game:
        </p>
        <ul className={list}>
          <li>receives your Play Games name and player ID;</li>
          <li>sends your highest stage, tower floor, and boss kills to the Google Play Games leaderboards, where other players may see them;</li>
          <li>keeps a copy of your progress as a saved game in your own Google account, so you can continue on another phone.</li>
        </ul>
        <p>
          You can sign out in the game&apos;s Google Play Games window, and you can control who sees your activity in your Google Play Games settings. Without sign-in, your progress is not sent to Google Play Games.
        </p>
      </Section>

      <Section n={3} title="Advertising">
        <ul className={list}>
          <li><strong>Ad partners:</strong> The game shows rewarded and full-screen ads through Google AdMob, with Unity Ads as a mediation partner. To show, limit, and measure ads and to prevent fraud, these partners may collect and share your advertising ID and other device identifiers, IP address (which can indicate approximate location), device and app information, and how you interact with ads.</li>
          <li><strong>Consent:</strong> Where the law requires it, such as in the European Economic Area, the United Kingdom, and Switzerland, the game uses Google&apos;s consent form to ask for your choice before it requests ads.</li>
          <li><strong>Changing your choice:</strong> The game does not yet have a button to reopen the consent form. Clearing the game&apos;s storage in your Android settings resets your choice, but it also deletes the progress saved on your device.</li>
          <li><strong>Advertising ID:</strong> You can reset or delete your advertising ID in your Android device settings under Privacy &gt; Ads.</li>
          <li><strong>Remove Ads:</strong> This purchase stops the game from showing ads. The advertising software still starts and may still contact the partners above.</li>
        </ul>
      </Section>

      <Section n={4} title="Purchases">
        <p>
          The optional Remove Ads purchase is processed by Google Play. We receive only the purchase information needed to unlock and restore it, never your payment details.
        </p>
      </Section>

      <Section n={5} title="Other data">
        <p>
          We do not add our own analytics or crash-reporting SDK. The Unity engine may send basic technical data about the device to Unity.
        </p>
      </Section>

      <Section n={6} title="Deleting your data">
        <ul className={list}>
          <li><strong>On your device:</strong> uninstall the game or clear its storage in your Android settings.</li>
          <li><strong>In your Google account:</strong> delete the saved game and leaderboard data in your Google Play Games settings.</li>
          <li><strong>Advertising partners:</strong> their data is kept for the periods set in their own policies.</li>
        </ul>
      </Section>

      <Section n={7} title="Partner policies">
        <p>We do not sell your personal information. These companies handle data under their own policies, and may process it in countries other than yours:</p>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col gap-3">
          {partners.map((p) => (
            <a key={p.url} href={p.url} target="_blank" rel="noopener noreferrer" className="text-emerald-700 hover:underline font-semibold text-xs inline-flex items-center gap-1.5">
              <span>{p.name}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ))}
        </div>
      </Section>

      <Section n={8} title="Children's privacy">
        <p>
          We do not knowingly collect personal information from children under the age of 13. The advertising partners in this policy may process device identifiers. If you believe a child has provided personal information, contact us and we will help.
        </p>
      </Section>

      <Section n={9} title="Changes to this policy">
        <p>When this policy changes, we publish the new version on this page and update the date at the top.</p>
      </Section>

      <Section n={10} title="Contact">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 inline-flex flex-wrap items-center gap-3 text-slate-900 text-xs sm:text-sm font-medium">
          <Mail className="w-4 h-4 text-emerald-600" />
          <span>{developer.email}</span>
          <span>Developer: <strong>{developer.name}</strong></span>
        </div>
      </Section>
    </div>
  );
};
