import React from "react";
import { ShieldCheck, Mail, ExternalLink } from "lucide-react";
import { AppItem, developer } from "@/data/apps";

interface StickmanPenaltyPrivacyContentProps {
  app: AppItem;
}

const partners = [
  { name: "Google AdMob (ads and ad consent)", url: "https://policies.google.com/privacy" },
  { name: "Google Analytics for Firebase (usage statistics)", url: "https://firebase.google.com/support/privacy" },
  { name: "Google Play Billing (purchases)", url: "https://payments.google.com/payments/apis-secure/get_legal_document?ldt=privacynotice" },
  { name: "Google Play Games (sign-in, leaderboards, saved game)", url: "https://policies.google.com/privacy?hl=en" },
  { name: "Unity (online play and Unity Ads)", url: "https://unity.com/legal/game-player-and-app-user-privacy-policy" },
];

const Section: React.FC<{ n: number; title: string; id?: string; children: React.ReactNode }> = ({ n, title, id, children }) => (
  <section id={id} className="space-y-3.5 scroll-mt-28 text-slate-700">
    <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
      <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">{n}</span>
      {title}
    </h2>
    {children}
  </section>
);

const list = "list-disc pl-5 space-y-2";

export const StickmanPenaltyPrivacyContent: React.FC<StickmanPenaltyPrivacyContentProps> = ({ app }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 shadow-sm space-y-9 text-slate-800 text-sm leading-relaxed">
      <div className="border-b border-slate-100 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 mb-3">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          Official Privacy Policy
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900">Privacy Policy</h1>
        <p className="text-xs text-slate-500 mt-2">
          Effective Date: December 26, 2026 • Application: {app.name} ({app.packageId})
        </p>
        <p className="text-slate-700 text-sm sm:text-base leading-relaxed mt-4">
          This policy explains what <strong>{app.name}</strong> (the &quot;Game&quot;) stores, what it sends, and how you can have it deleted. The Game is free to play, shows ads and offers optional purchases. You do not need to give your real name, email address or phone number to play.
        </p>
      </div>

      <Section n={1} title="What stays on your device">
        <p>
          Your story progress, coins, items, character, settings and the nickname you type are saved on your device. If your phone&apos;s Android backup is switched on, Google may also keep a copy of this save in your Google account backup. If you never use the online features or Google Play Games (see section 2), we do not receive this data.
        </p>
      </Section>

      <Section n={2} title="What is sent when you play online">
        <p>
          The weekly tournament, friends, challenges and live duels need a server. When you open one of these features, the Game creates a guest account on Unity Gaming Services and sends:
        </p>
        <ul className={list}>
          <li><strong>A random player ID.</strong> It is not linked to your Google account.</li>
          <li><strong>Your nickname</strong>, if you choose one. Your friends see it, and from version 18 of the Game all other players see it in the weekly tournament and its world ranking, after you agree on the join screen. Until then they see a generated name. Please do not use your real name.</li>
          <li><strong>Game data:</strong> points, goals, rank, your recorded kicks, character look, equipment and home pitch. Other players see this when they meet you.</li>
          <li><strong>Friend list, friend requests and blocked players.</strong></li>
          <li><strong>When you are online</strong>, from version 19 of the Game, if you have a player ID: while the Game is open, your friends can see that you are online, and a friend you invite to a live duel receives the room code. Other players do not see this.</li>
          <li><strong>Your IP address</strong>, which every internet connection sends and which the service provider receives.</li>
        </ul>
        <p>In a live duel you can send your friend one of eight fixed stickers, and you can hide the stickers of the other player. There is no chat and no way to send free text, photos or voice to other players, apart from your nickname. You can report the name of another player in the tournament: this hides it on your phone and opens an email to us with the name and player ID. We review reports and can remove a name.</p>
        <p>
          <strong>Google Play Games.</strong> If you have a Google Play Games profile, the Game signs you in with it when it starts. The Game then receives your Play Games name and player ID, sends your goals, saves and wins to the Google Play Games leaderboards, and keeps a copy of your progress as a saved game in your own Google account, so that you can continue on another phone. We do not receive your email address. Who can see your scores and activity is set in your Google Play Games settings, and you can delete the saved game and your Play Games data there as well.
        </p>
      </Section>

      <Section n={3} title="Ads">
        <p>
          Ads are provided by Google AdMob, which can also show ads from Unity Ads. These companies may collect your advertising ID, IP address (which can show your approximate location), ad views and taps, and technical and diagnostic information about your device, for advertising, analytics and fraud prevention. Where the law requires it, the Game asks for your consent first, and you can change your choice later under <strong>Settings &gt; Ad privacy options</strong>. You can also delete or reset your advertising ID in the settings of your Android device.
        </p>
      </Section>

      <Section n={4} title="Usage statistics">
        <p>
          The Game contains Google Analytics for Firebase. It automatically collects an app instance ID, your advertising ID, app opens and session length, purchases made in the app, device model, Android version, language and approximate location (country or city, taken from the IP address). The Unity engine may also send basic technical data about the device. We use this to see how the Game is used and to improve it.
        </p>
      </Section>

      <Section n={5} title="Purchases">
        <p>
          Purchases are handled by Google Play. We never see your card or payment details. The Game receives the product you bought and a purchase token from Google Play and keeps them on your device, so that it can deliver and restore your purchase.
        </p>
      </Section>

      <Section n={6} title="Who receives data">
        <p>We do not sell your personal information. Data goes only to the services the Game needs, and each of them follows its own policy:</p>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col gap-3">
          {partners.map((p) => (
            <a key={p.url} href={p.url} target="_blank" rel="noopener noreferrer" className="text-emerald-700 hover:underline font-semibold text-xs inline-flex items-center gap-1.5">
              <span>{p.name}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ))}
        </div>
        <p>These providers may process data in countries other than yours.</p>
      </Section>

      <Section n={7} title="How long data is kept and how to delete it" id="delete-data">
        <ul className={list}>
          <li><strong>On your device:</strong> uninstall the Game, or clear its storage in the Android settings.</li>
          <li><strong>Online:</strong> your guest account, nickname, friend list and scores are kept until you ask us to delete them. Uninstalling the Game does not delete them.</li>
          <li><strong>Ads and statistics:</strong> kept by Google and Unity for the periods set in their own policies.</li>
        </ul>
        <p>
          To delete your online data, email <a href={`mailto:${developer.email}?subject=Delete%20my%20data%20-%20Stickman%20Penalty`} className="text-emerald-700 hover:underline font-semibold">{developer.email}</a> with the subject &quot;Delete my data&quot; and your full player ID from the Friends screen (nickname and number, for example Rio#1234). We delete the account and everything linked to it within 30 days. You can also ask us for a copy of your data or to correct it.
        </p>
      </Section>

      <Section n={8} title="Security">
        <p>The Game sends online data over encrypted connections (HTTPS). No method of transmission or storage is completely secure, so we cannot promise absolute security.</p>
      </Section>

      <Section n={9} title="Children">
        <p>
          The Game is made for players aged 13 and over. We do not knowingly collect personal information from children under 13. If you are a parent or guardian and believe your child has given us personal information, contact us and we will delete it.
        </p>
      </Section>

      <Section n={10} title="Changes to this policy">
        <p>When this policy changes, we publish the new version on this page and update the date at the top.</p>
      </Section>

      <Section n={11} title="Contact">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 inline-flex flex-wrap items-center gap-3 text-slate-900 text-xs sm:text-sm font-medium">
          <Mail className="w-4 h-4 text-emerald-600" />
          <span>{developer.email}</span>
          <span>Developer: <strong>{developer.name}</strong></span>
        </div>
      </Section>
    </div>
  );
};
