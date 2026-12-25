import React from "react";
import {
  ShieldCheck,
  Lock,
  Mail,
  HardDrive,
  EyeOff,
  FolderLock,
  FileCheck2,
  Megaphone,
  Crown,
} from "lucide-react";
import { AppItem, developer } from "@/data/apps";

interface OfflinePdfPrivacyContentProps {
  app: AppItem;
}

export const OfflinePdfPrivacyContent: React.FC<OfflinePdfPrivacyContentProps> = ({ app }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 shadow-sm space-y-9 text-slate-800 text-sm leading-relaxed">
      {/* Header */}
      <div className="border-b border-slate-100 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800 mb-3">
          <HardDrive className="w-4 h-4 text-emerald-600" />
          Your Documents Never Leave Your Device
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900">
          Privacy Policy for Offline PDF Editor &amp; Sign
        </h1>
        <p className="text-xs text-slate-500 mt-2">
          Effective Date: September 15, 2026 • Last Updated: December 25, 2026 • Application: {app.name} ({app.packageId})
        </p>
        <p className="text-slate-700 text-sm sm:text-base leading-relaxed mt-4">
          Thank you for choosing <strong>Offline PDF Editor &amp; Sign</strong> (&quot;we&quot;, &quot;our&quot;, or &quot;the App&quot;). We respect your privacy and are committed to protecting your personal data and documents.
        </p>
        <p className="text-slate-700 text-sm leading-relaxed mt-2">
          This Privacy Policy explains how the App processes your documents strictly on your device, what limited data is handled by our advertising partners to show ads, and how the optional VIP purchase works.
        </p>
      </div>

      {/* Section 1 */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">1</span>
          Core Privacy Principles
        </h2>
        <div className="grid grid-cols-1 gap-3.5 pt-1">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <HardDrive className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold text-slate-900">100% On-Device Document Processing</h3>
              <p className="text-xs text-slate-700 mt-1">
                All document operations, including editing text, placing digital signatures, annotating, merging, splitting, compressing, watermarking, converting, filling forms, and password protection, are executed entirely on your device. Your PDF files, images, and signatures are never uploaded to any server.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <EyeOff className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold text-slate-900">No User Accounts</h3>
              <p className="text-xs text-slate-700 mt-1">
                You do not need to register, log in, or provide personal details (such as name, email, or phone number) to use the App. We do not operate our own servers and do not collect personal information ourselves.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
            <Megaphone className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-xs font-bold text-slate-900">Ad-Supported</h3>
              <p className="text-xs text-slate-700 mt-1">
                The free version of the App shows ads through Google AdMob, with Unity Ads as a mediation partner. The App uses an internet connection to load ads, to process the optional VIP purchase through Google Play, and in the two cases described under &quot;Web content&quot; in Section 2.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2 */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">2</span>
          Advertising &amp; Data Collected by Third Parties
        </h2>
        <p className="text-slate-700">
          To show and measure ads, the following third-party SDKs may automatically collect and share limited data from your device:
        </p>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-700">
          <ul className="list-disc pl-5 space-y-1.5">
            <li><strong>Device or other IDs:</strong> Google Advertising ID (GAID) and similar identifiers, used for advertising, analytics, and fraud prevention.</li>
            <li><strong>Approximate location:</strong> derived from your IP address, used for ad delivery and analytics. The App does not request GPS or precise location.</li>
            <li><strong>App interactions:</strong> such as ad views and clicks, used for advertising and analytics.</li>
            <li><strong>Crash logs and diagnostics:</strong> technical performance data used by the ad SDKs for analytics.</li>
          </ul>
        </div>
        <p className="text-slate-700">
          This data is handled by our partners under their own privacy policies:{" "}
          <a href="https://policies.google.com/privacy" className="text-emerald-700 underline" target="_blank" rel="noopener noreferrer">Google (AdMob)</a> and{" "}
          <a href="https://unity.com/legal/game-player-and-app-user-privacy-policy" className="text-emerald-700 underline" target="_blank" rel="noopener noreferrer">Unity Ads</a>. All data is encrypted in transit.
        </p>
        <p className="text-slate-700">
          <strong>Your choices:</strong> In regions where consent is required (such as the EEA and UK), the App asks for your choice through Google&apos;s consent form before it requests ads. The App does not currently have a button to reopen this form. Clearing the App&apos;s data in your Android settings resets your choice, and the form is shown again where it is required. You can also reset or delete your Advertising ID, or opt out of personalized ads, at any time in your Android settings (Settings → Google → Ads / Privacy → Ads).
        </p>
        <p className="text-slate-700">
          <strong>Web content:</strong> The support page opens the Buy Me a Coffee website inside the App, and that website handles data under its own policy. If HTML code that you convert to PDF links to online images, styles, or scripts, the App loads them from the addresses in that code. These websites can see your IP address.
        </p>
        <p className="text-slate-700">
          We do not add our own analytics or crash-reporting SDK.
        </p>
        <p className="text-slate-700">
          <strong>What is never shared with advertising partners:</strong> the content of your documents, file names, signatures, or anything you type inside the App.
        </p>
      </section>

      {/* Section 3 */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">3</span>
          VIP Purchase (Google Play Billing)
        </h2>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
          <Crown className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <p className="text-xs text-slate-700">
            The optional one-time &quot;VIP Remove Ads&quot; purchase is processed entirely by Google Play. We never see or store your payment details. The App only receives a purchase confirmation from Google Play to remove ads and unlock PRO tools on your device.
          </p>
        </div>
      </section>

      {/* Section 4 */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">4</span>
          Device Permissions &amp; File Storage (SAF Compliance)
        </h2>
        <p className="text-slate-700">
          The App strictly complies with modern Android Scoped Storage and Storage Access Framework (SAF) standards:
        </p>
        <div className="space-y-3 pl-1">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
              <FolderLock className="w-4 h-4 text-emerald-600" />
              <span>Storage Access Framework (SAF)</span>
            </div>
            <p className="text-xs text-slate-700">
              When opening or saving a document, the App delegates file selection to Android’s official system document picker. The App only accesses the specific file URI explicitly selected by you.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
              <Lock className="w-4 h-4 text-emerald-600" />
              <span>Permissions Used</span>
            </div>
            <p className="text-xs text-slate-700">
              The App does not request broad file access such as <code className="font-mono text-slate-800 bg-slate-100 px-1 py-0.5 rounded">MANAGE_EXTERNAL_STORAGE</code>. It uses <code className="font-mono text-slate-800 bg-slate-100 px-1 py-0.5 rounded">INTERNET</code> and <code className="font-mono text-slate-800 bg-slate-100 px-1 py-0.5 rounded">ACCESS_NETWORK_STATE</code> to load ads, <code className="font-mono text-slate-800 bg-slate-100 px-1 py-0.5 rounded">AD_ID</code> for the Advertising ID, <code className="font-mono text-slate-800 bg-slate-100 px-1 py-0.5 rounded">BILLING</code> for the VIP purchase, and <code className="font-mono text-slate-800 bg-slate-100 px-1 py-0.5 rounded">VIBRATE</code> for vibration.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
              <FileCheck2 className="w-4 h-4 text-emerald-600" />
              <span>Document Previews</span>
            </div>
            <p className="text-xs text-slate-700">
              Previews are rendered in the App&apos;s memory. The App saves a finished document only to the location you choose in the system file picker.
            </p>
          </div>
        </div>
      </section>

      {/* Section 5 */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">5</span>
          Google Play Data Safety Declarations
        </h2>
        <p className="text-slate-700">
          In accordance with Google Play&apos;s Data Safety requirements:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <span className="font-bold text-slate-900">Data Collection:</span> Yes, by ad SDKs: approximate location, device IDs, app interactions, crash logs, diagnostics.
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <span className="font-bold text-slate-900">Data Sharing:</span> Yes, with advertising partners (Google AdMob, Unity Ads) for advertising, analytics, and fraud prevention.
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <span className="font-bold text-slate-900">Data Encryption in Transit:</span> Yes.
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <span className="font-bold text-slate-900">Your Documents:</span> Never collected or shared. Processed only on your device.
          </div>
        </div>
      </section>

      {/* Section 6 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">6</span>
          Children&apos;s Privacy
        </h2>
        <p className="text-slate-700">
          The App is not directed at children under the age of 13, and we do not knowingly collect personal information from children. Ad requests from the App are not configured for child-directed treatment. If you believe a child has provided personal information, please contact us.
        </p>
      </section>

      {/* Section 7 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">7</span>
          Third-Party Libraries
        </h2>
        <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1.5">
          <li><strong>PDFBox-Android:</strong> local rendering and manipulation of PDF documents (offline).</li>
          <li><strong>Android Jetpack &amp; Compose:</strong> standard Android UI toolkit provided by Google.</li>
          <li><strong>Google Mobile Ads SDK (AdMob) &amp; User Messaging Platform:</strong> ad delivery and consent management.</li>
          <li><strong>Unity Ads (via AdMob mediation):</strong> ad delivery.</li>
          <li><strong>Google Play Billing Library:</strong> processing of the optional VIP purchase.</li>
        </ul>
      </section>

      {/* Section 8 */}
      <section className="space-y-3.5">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">8</span>
          Changes to This Privacy Policy
        </h2>
        <p className="text-slate-700">
          We may periodically update this Privacy Policy to reflect software improvements or regulatory changes. Any revisions will be published with an updated &quot;Last Updated&quot; date.
        </p>
      </section>

      {/* Section 9 */}
      <section className="space-y-3.5 pt-4 border-t border-slate-100">
        <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-xs font-bold">9</span>
          Contact Information
        </h2>
        <p className="text-slate-700">
          If you have any questions or concerns regarding this Privacy Policy or your privacy while using the App, please contact us at:
        </p>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 inline-flex flex-col sm:flex-row items-start sm:items-center gap-3 text-slate-900 text-xs sm:text-sm font-medium">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-emerald-600" />
            <span>{developer.email}</span>
          </div>
          <span className="hidden sm:inline text-slate-300">•</span>
          <div className="text-slate-700">
            Application: <strong>{app.name}</strong> (<code className="font-mono">{app.packageId}</code>)
          </div>
        </div>
      </section>

      <div className="flex items-center gap-2 text-xs text-slate-500">
        <ShieldCheck className="w-4 h-4 text-emerald-600" />
        <span>Your documents stay on your device.</span>
      </div>
    </div>
  );
};
