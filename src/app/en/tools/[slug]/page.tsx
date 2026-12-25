import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { apps, developer } from "@/data/apps";
import { getAmazonProductById } from "@/data/amazonProducts";
import { tools, getTool } from "@/data/tools";
import { playHref } from "@/lib/analytics";
import { ToolWidget } from "@/components/tools/ToolWidget";
import { PlayClickLink } from "@/components/blog/PlayClickLink";
import { AmazonInlineCallout } from "@/components/blog/AmazonProductCard";

type Props = { params: { slug: string } };

export const dynamicParams = false;
export const generateStaticParams = () => tools.map((t) => ({ slug: t.slug }));

export function generateMetadata({ params }: Props): Metadata {
  const t = getTool(params.slug);
  if (!t) return {};
  const url = `${developer.website}/en/tools/${t.slug}/`;
  return {
    title: { absolute: `${t.title} | D Lucky X` },
    description: t.description,
    alternates: { canonical: url },
    openGraph: { title: t.title, description: t.description, url, type: "website", locale: "en_US", images: [{ url: `${developer.website}/images/logo.png`, width: 512, height: 512 }] },
    twitter: { card: "summary", title: t.title, description: t.description },
  };
}

export default function ToolPage({ params }: Props) {
  const t = getTool(params.slug);
  if (!t) notFound();
  const url = `${developer.website}/en/tools/${t.slug}/`;
  const product = t.product ? getAmazonProductById(t.product) : undefined;
  const app = apps.find((a) => a.slug === (t.app || (t.category === "Gaming" ? "stickman-penalty-rush" : t.category === "Education" ? "monster-math-train-brain" : "")));
  const same = tools.filter((x) => x.category === t.category), at = same.indexOf(t); // the next ones in the list, so every tool page gets links
  const related = [...same.slice(at + 1), ...same.slice(0, at), ...tools.filter((x) => x.category !== t.category)].slice(0, 6);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebApplication", name: t.name, url, description: t.description, applicationCategory: "UtilitiesApplication", operatingSystem: "Any (web browser)", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, publisher: { "@id": `${developer.website}/#organization` }, inLanguage: "en" },
      { "@type": "FAQPage", mainEntity: t.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Free tools", item: `${developer.website}/en/tools/` },
        { "@type": "ListItem", position: 2, name: t.name, item: url },
      ] },
    ],
  };

  return (
    <div className="bg-[#fafaf9] pt-24 pb-16 sm:pt-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-600">
          <Link href="/en/tools/" className="hover:underline">Free tools</Link> / <span className="font-semibold text-emerald-800">{t.category}</span>
        </nav>
        <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-5xl">{t.name}</h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-700 sm:text-lg">{t.intro}</p>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <ToolWidget slug={t.slug} />
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-12">
          <article className="lg:col-span-8">
            <h2 className="font-display text-2xl font-bold text-slate-900">How to use it</h2>
            <ol className="mt-4 list-decimal space-y-2 pl-5 leading-relaxed text-slate-700">{t.steps.map((s) => <li key={s}>{s}</li>)}</ol>

            <h2 className="mt-10 font-display text-2xl font-bold text-slate-900">{t.about.heading}</h2>
            {t.about.body.map((p) => <p key={p} className="mt-4 leading-relaxed text-slate-700">{p}</p>)}

            <h2 className="mt-10 font-display text-2xl font-bold text-slate-900">Questions</h2>
            <div className="mt-4 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
              {t.faq.map(([q, a]) => (
                <details key={q} className="group p-5">
                  <summary className="flex cursor-pointer list-none justify-between gap-4 font-semibold text-slate-900">
                    {q}<span aria-hidden="true" className="text-emerald-700 transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-2 leading-relaxed text-slate-700">{a}</p>
                </details>
              ))}
            </div>
          </article>

          <aside className="space-y-6 lg:col-span-4">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">More free tools</h2>
              <ul className="mt-3 space-y-1">
                {related.map((r) => (
                  <li key={r.slug}><Link href={`/en/tools/${r.slug}/`} className="block rounded-lg px-3 py-2 text-slate-800 hover:bg-white hover:text-emerald-800">{r.name}</Link></li>
                ))}
                <li><Link href="/en/tools/" className="block px-3 py-2 font-semibold text-emerald-800 underline underline-offset-4">All tools</Link></li>
              </ul>
            </div>
            {app && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-3">
                  <Image src={app.icon} alt="" width={48} height={48} className="rounded-xl border border-slate-200" />
                  <p className="font-display font-bold text-slate-900">{app.name}</p>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{app.tagline}</p>
                <PlayClickLink href={playHref(app.playUrl, `tool_${t.slug}`)} slug={app.slug} name={app.name} source={`tool_${t.slug}`} className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-bold text-white hover:bg-slate-800">
                  Free on Google Play
                </PlayClickLink>
              </div>
            )}
            {product && (
              <>
                <AmazonInlineCallout product={product} lang="en" />
                <p className="-mt-6 text-xs text-slate-600">We may earn a commission from Amazon links, at no extra cost to you.</p>
              </>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
