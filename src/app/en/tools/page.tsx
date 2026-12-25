import type { Metadata } from "next";
import ToolBrowser from "@/components/tools/ToolBrowser";
import { developer } from "@/data/apps";
import { tools, CATEGORY_ORDER, worksheetTool } from "@/data/tools";

const url = `${developer.website}/en/tools/`;
const description = "Free calculators, converters, timers, text tools and generators that run in your browser. Plus free AI tools for images, writing and translation. No sign-up needed.";

export const metadata: Metadata = {
  title: { absolute: "Free Online Tools: Calculators, Converters, Timers | D Lucky X" },
  description,
  alternates: { canonical: url },
  openGraph: { title: "Free online tools", description, url, type: "website", locale: "en_US" },
};

export default function ToolsIndex() {
  const all = [...tools, worksheetTool];
  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Free online tools",
    itemListElement: all.map((t, i) => ({ "@type": "ListItem", position: i + 1, url: `${url}${t.slug}/`, name: t.name })),
  };
  return (
    <div className="bg-[#fafaf9] pt-24 pb-20 sm:pt-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl">Free online tools</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-700 sm:text-lg">
          Small tools for everyday sums, text, time and games. Most run entirely in your browser, so what you type stays on your device. Live data and AI tools ask a public service for the answer, and each one says which.
        </p>
        <ToolBrowser
          tools={all.map(({ slug, name, category, description }) => ({ slug, name, category, description }))}
          categories={CATEGORY_ORDER.filter((c) => all.some((t) => t.category === c))}
          featured={["ai-image-generator", "free-fire-sensitivity"]}
        />
      </div>
    </div>
  );
}
