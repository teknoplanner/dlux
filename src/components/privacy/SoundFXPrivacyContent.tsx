import React from "react";
import {
  Mic,
  HardDrive,
  EyeOff,
  WifiOff,
  ShieldCheck,
  CheckCircle2,
  Trash2,
  Settings,
  Mail,
  Volume2,
  FileAudio,
} from "lucide-react";
import { AppItem, developer } from "@/data/apps";

interface SoundFXPrivacyContentProps {
  app: AppItem;
}

export const SoundFXPrivacyContent: React.FC<SoundFXPrivacyContentProps> = ({ app }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 shadow-sm space-y-9 text-slate-800 text-sm leading-relaxed">
      {/* Header */}
      <div className="border-b border-slate-100 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 mb-3">
          <WifiOff className="w-4 h-4 text-emerald-600" />
          On-Device Audio Processing
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900">
          Privacy Policy for SoundFX Studio
        </h1>
        <p className="text-xs text-slate-500 mt-2">
          Last Updated: December 25, 2026 • Effective Date: December 25, 2026 • Application: {app.name} ({app.packageId})
        </p>
        <p className="text-slate-700 text-sm sm:text-base leading-relaxed mt-4">
          Welcome to <strong>SoundFX Studio</strong> (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;). We are committed to protecting your privacy and ensuring you have a secure experience when using our mobile application.
        </p>
        <p className="text-slate-700 text-sm leading-relaxed mt-2">
          This Privacy Policy explains how SoundFX Studio handles your information when you use our application.
        </p>
      </div>

      {/* Section 1: Core Principles */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">1</span>
          Summary of Our Core Privacy Principles
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <WifiOff className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold text-slate-900">On-Device Audio Features</h3>
              <p className="text-xs text-slate-700 mt-1">
                Recording, effects, and editing run on your device. The internet is used only to show ads, process the optional VIP purchase, and download optional voice and music models.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <EyeOff className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold text-slate-900">No Accounts or Data Sales</h3>
              <p className="text-xs text-slate-700 mt-1">
                We do not run servers that collect your name, email address, phone number, or recordings, and we do not sell your data.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold text-slate-900">Ads in the Free Version</h3>
              <p className="text-xs text-slate-700 mt-1">
                The free version shows ads from Google AdMob and Unity Ads. These partners may collect device data as described in Section 4.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <Volume2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold text-slate-900">Private Audio Processing</h3>
              <p className="text-xs text-slate-700 mt-1">
                All voice morphing, DSP algorithms, and audio recordings remain strictly on your physical device.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Permissions */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">2</span>
          Information We Access and How It Is Used
        </h2>
        <p className="text-slate-700">
          SoundFX Studio requests minimal device permissions strictly necessary to deliver audio editing and voice changing functionality:
        </p>

        <div className="space-y-3 pt-1">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
              <Mic className="w-4 h-4" />
              <span>A. Microphone Access (<code>RECORD_AUDIO</code>)</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
              <li><strong>Purpose:</strong> Required to allow you to record your voice and apply sound effects.</li>
              <li><strong>Scope:</strong> The microphone is accessed only when you explicitly press the Record button on the recording screen. We never record audio in the background or when the app is closed.</li>
              <li><strong>Handling:</strong> Audio streams are processed in real-time in your device&apos;s memory using on-device Digital Signal Processing (DSP) algorithms. Audio recordings are saved exclusively to your local device storage. Audio is never uploaded or transmitted to any remote server or cloud service.</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
              <FileAudio className="w-4 h-4" />
              <span>B. Storage and Audio File Access (<code>READ_MEDIA_AUDIO</code> / <code>READ_EXTERNAL_STORAGE</code>)</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
              <li><strong>Purpose:</strong> Required only if you choose to import existing audio files from your device into the app for editing.</li>
              <li><strong>Scope:</strong> The application accesses only the specific audio files you explicitly select via the system file picker. We do not scan, collect, or read any other files, photos, or documents on your device.</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
              <FileAudio className="w-4 h-4" />
              <span>C. Videos and Songs for the Music Splitter</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
              <li><strong>Purpose:</strong> Used only to separate vocals and instruments in a video or song you pick through the system file picker.</li>
              <li><strong>Handling:</strong> Separation runs entirely on your device and the file is never uploaded.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Section 3: Data Storage & Security */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">3</span>
          Data Storage and Security
        </h2>
        <div className="space-y-2.5 text-slate-700">
          <p>
            <strong>Local Storage:</strong> All recordings, exported files, and app settings (such as language preference) are saved directly in your device&apos;s internal app storage or the public music directory you choose.
          </p>
          <p>
            <strong>User Control:</strong> You maintain complete ownership and control over your audio files. You can delete, rename, lock, or export any recording at any time directly through the application interface.
          </p>
          <p>
            <strong>App Uninstall:</strong> If you uninstall SoundFX Studio or clear the app data via your Android device settings, all locally stored recordings in the app&apos;s private sandbox are automatically removed.
          </p>
        </div>
      </section>

      {/* Section 4: Third-Party Services */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">4</span>
          Advertising and Third-Party Services
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
          <li><strong>Advertising:</strong> The free version shows ads through Google AdMob, with Unity Ads as a mediation partner. To show, limit, and measure ads and to prevent fraud, these partners may collect and share your advertising ID and other device identifiers, IP address (which can indicate approximate location), device and app information, and how you interact with ads. Your recordings and media files are never shared with them.</li>
          <li><strong>Consent:</strong> In the European Economic Area, the United Kingdom, and Switzerland, the app asks for your choice with a Google consent form before it requests ads.</li>
          <li><strong>Purchases:</strong> The optional VIP purchase is processed by Google Play. We receive only the purchase status, never your payment details.</li>
          <li><strong>Model downloads:</strong> If you choose to download a voice or music model, the file comes from GitHub or Hugging Face. As with any download, these hosts can see your IP address. No recordings or media files are sent.</li>
          <li><strong>System voice:</strong> If you choose the system voice for text to speech, your text is handled by the text-to-speech engine installed on your device, under that provider&apos;s own policy.</li>
        </ul>
        <p className="text-slate-700">We do not add our own analytics or crash-reporting SDK. Partner policies:</p>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
          <li><a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">Google Privacy Policy</a></li>
          <li><a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">How Google uses data from partner apps</a></li>
          <li><a href="https://unity.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-emerald-700 underline">Unity Privacy Policy</a></li>
        </ul>
      </section>

      {/* Section 5: Children's Privacy */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">5</span>
          Children&apos;s Privacy
        </h2>
        <p className="text-slate-700">
          We do not knowingly collect personal information from children under the age of 13. The advertising partners in Section 4 may process device identifiers. If you believe a child has provided personal information, contact us and we will help.
        </p>
      </section>

      {/* Section 6: Rights and Choices */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">6</span>
          Your Rights and Choices
        </h2>
        <p className="text-slate-700">
          Your recordings stay on your device, so you control them directly. You can also control advertising data:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
          <li><strong>Deletion:</strong> You can delete any saved recording within the app with a single tap.</li>
          <li><strong>Revoking Permissions:</strong> You can review and revoke Microphone or Storage permissions at any time through your Android device settings (<em>Settings &gt; Apps &gt; SoundFX Studio &gt; Permissions</em>).</li>
          <li><strong>Ad choices:</strong> Where the consent form applies, you can change your choice at any time in the app under Settings &gt; Ads &gt; Ad privacy options.</li>
          <li><strong>Advertising ID:</strong> You can reset or delete your advertising ID in your Android device settings under Privacy &gt; Ads.</li>
          <li><strong>No ads:</strong> Lifetime VIP removes ads from the app.</li>
        </ul>
      </section>

      {/* Section 7: Changes to Policy */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">7</span>
          Changes to This Privacy Policy
        </h2>
        <p className="text-slate-700">
          We may update this Privacy Policy from time to time to reflect changes in our practices or applicable laws. Any updates will be reflected in this document with a revised &quot;Last updated&quot; date. We encourage you to review this policy periodically.
        </p>
      </section>

      {/* Section 8: Contact */}
      <section className="space-y-4 pt-4 border-t border-slate-100">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">8</span>
          Contact Us
        </h2>
        <p className="text-slate-700">
          If you have any questions, concerns, or feedback regarding this Privacy Policy or SoundFX Studio, please contact our developer support:
        </p>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 inline-flex flex-col sm:flex-row items-start sm:items-center gap-3 text-slate-900 text-xs">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-emerald-600" />
            <span>{developer.email}</span>
          </div>
          <span className="hidden sm:inline text-slate-300">•</span>
          <span>Developer: {developer.name}</span>
        </div>
      </section>
    </div>
  );
};
