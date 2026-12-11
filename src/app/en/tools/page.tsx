import type { Metadata } from "next";
import Link from "next/link";
import { developer } from "@/data/apps";
import { tools, CATEGORY_ORDER, worksheetTool } from "@/data/tools";

const url = `${developer.website}/en/tools/`;
const description = "Free calculators, converters, timers, text tools and generators that run in your browser. No sign-up, no ads in the tools, and your data stays on your device.";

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
          Small tools for everyday sums, text, time and games. They run in your browser, so what you type stays on your device.
        </p>
        <nav aria-label="Tool categories" className="mt-6 flex flex-wrap gap-2">
          {CATEGORY_ORDER.filter((c) => all.some((t) => t.category === c)).map((c) => (
            <a key={c} href={`#${c.toLowerCase()}`} className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-800 hover:border-slate-400">{c}</a>
          ))}
        </nav>
        {CATEGORY_ORDER.map((c) => {
          const list = all.filter((t) => t.category === c);
          if (!list.length) return null;
          return (
            <section key={c} id={c.toLowerCase()} className="mt-12 scroll-mt-24">
              <h2 className="font-display text-2xl font-bold text-slate-900">{c}</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((t) => (
                  <li key={t.slug}>
                    <Link href={`/en/tools/${t.slug}/`} className="block h-full rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-emerald-600">
                      <span className="font-display font-bold text-slate-900">{t.name}</span>
                      <span className="mt-1 block text-sm leading-relaxed text-slate-600 line-clamp-2">{t.description}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
