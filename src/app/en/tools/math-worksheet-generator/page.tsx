import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { apps, developer } from "@/data/apps";
import { getAmazonProductById } from "@/data/amazonProducts";
import { playHref } from "@/lib/analytics";
import { WorksheetGenerator } from "@/components/tools/WorksheetGenerator";
import { PlayClickLink } from "@/components/blog/PlayClickLink";
import { AmazonInlineCallout } from "@/components/blog/AmazonProductCard";

const url = `${developer.website}/en/tools/math-worksheet-generator/`;
const title = "Free Math Worksheet Generator: Printable PDF with Answer Key";
const description =
  "Make printable addition, subtraction, multiplication and division worksheets in seconds. Pick the number range, turn carrying on or off, and print or save as PDF with an answer key. Free, no sign-up.";

export const metadata: Metadata = {
  title: { absolute: `${title} | D Lucky X` },
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, type: "website", locale: "en_US", images: [{ url: `${developer.website}/images/logo.png`, width: 512, height: 512 }] },
  twitter: { card: "summary", title, description },
};

const faqs: [string, string][] = [
  ["Is this worksheet generator free?", "Yes. There is no account, no watermark and no limit. Make as many sheets as you like."],
  ["How do I save a worksheet as a PDF?", "Press “Print or save as PDF”, then choose “Save as PDF” as the printer. On Android and iPhone the share or print menu has the same option."],
  ["What does “no carrying or borrowing” mean?", "Every column adds to 9 or less, and in subtraction every top digit is at least as big as the one below it. Children can practise the column method before they learn regrouping."],
  ["Can I print the same worksheet again later?", "Yes. The page address holds the settings and a seed number, so bookmarking or sharing the link brings back the exact same problems."],
  ["Which grade is each number range for?", "Up to 10 suits kindergarten and grade 1, up to 20 grade 1 and 2, up to 100 grade 2 and 3, and up to 1000 grade 3 and 4. Multiplication and division use times tables up to 12."],
];

export default function Page() {
  const monster = apps.find((a) => a.slug === "monster-math-train-brain");
  const stylus = getAmazonProductById("kids-stylus");
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Math Worksheet Generator",
        url,
        description,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Any (web browser)",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        publisher: { "@id": `${developer.website}/#organization` },
        inLanguage: "en",
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${developer.website}/` },
          { "@type": "ListItem", position: 2, name: "Math Worksheet Generator", item: url },
        ],
      },
    ],
  };

  return (
    <div className="bg-gradient-to-b from-emerald-50/60 via-[#fafaf9] to-[#fafaf9] pt-24 sm:pt-28 pb-16 print:p-0 print:bg-none print:bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="no-print max-w-3xl">
          <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
            <Link href="/" className="hover:underline">Home</Link> / <span className="text-emerald-800 font-semibold">Free tools</span>
          </nav>
          <h1 className="mt-4 font-display font-bold tracking-tight text-slate-950 text-3xl sm:text-5xl leading-[1.1]">
            Free math worksheet generator
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-700 leading-relaxed">
            Build a printable arithmetic worksheet for your child or class in a few clicks. Choose the operation and number
            range, switch carrying on or off, then print it or save it as a PDF. An answer key prints on its own page.
          </p>
        </div>

        <div className="mt-8">
          <WorksheetGenerator />
        </div>

        <div className="no-print mt-14 grid gap-10 lg:grid-cols-12">
          <section className="lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-slate-900">How to get the most from a worksheet</h2>
            <ol className="mt-4 list-decimal pl-5 space-y-3 text-slate-700 leading-relaxed">
              <li><b>Start easy.</b> Pick a range your child can already finish in under five minutes. Confidence first, speed later.</li>
              <li><b>Practise one skill at a time.</b> Use “No carrying or borrowing” until the column method feels automatic, then switch it off.</li>
              <li><b>Time it, not every day.</b> Write the time at the top once a week. Beating last week’s time is a better goal than a perfect score.</li>
              <li><b>Mark it together.</b> The answer key is on a separate page so you can check mistakes side by side and talk through them.</li>
            </ol>

            <h2 className="mt-10 font-display text-2xl font-bold text-slate-900">Frequently asked questions</h2>
            <div className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
              {faqs.map(([q, a]) => (
                <details key={q} className="group p-5">
                  <summary className="cursor-pointer list-none font-semibold text-slate-900 flex justify-between gap-4">
                    {q}
                    <span aria-hidden="true" className="text-emerald-700 transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-2 text-slate-700 leading-relaxed">{a}</p>
                </details>
              ))}
            </div>
          </section>

          <aside className="lg:col-span-5 space-y-6">
            {monster && (
              <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">Practice on a phone too</p>
                <div className="mt-3 flex items-center gap-4">
                  <Image src={monster.icon} alt="" width={56} height={56} className="rounded-2xl border border-slate-200" />
                  <p className="font-display text-lg font-bold text-slate-900">{monster.name}</p>
                </div>
                <p className="mt-3 text-sm text-slate-700 leading-relaxed">
                  Our free Android game turns the same four operations into monster battles, with a timed Math Rush mode. It
                  works offline.
                </p>
                <PlayClickLink
                  href={playHref(monster.playUrl, "math_worksheet_tool")}
                  slug={monster.slug}
                  name={monster.name}
                  source="math_worksheet_tool"
                  className="mt-4 inline-flex items-center justify-center min-h-[44px] w-full px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold"
                >
                  Get it on Google Play
                </PlayClickLink>
              </div>
            )}
            {stylus && <AmazonInlineCallout product={stylus} lang="en" />}
            <p className="text-xs text-slate-600">If you buy through the Amazon link we may earn a commission, at no extra cost to you.</p>
          </aside>
        </div>
      </div>
    </div>
  );
}
