import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { apps, developer } from "@/data/apps";
import { games, getGame } from "@/data/games";
import { playHref } from "@/lib/analytics";
import GamePlayer from "@/components/games/GamePlayer";
import { Cover } from "@/components/games/GameBrowser";
import { PlayClickLink } from "@/components/blog/PlayClickLink";

type Props = { params: { slug: string } };

export const dynamicParams = false;
export const generateStaticParams = () => games.map((g) => ({ slug: g.slug }));

export function generateMetadata({ params }: Props): Metadata {
  const g = getGame(params.slug);
  if (!g) return {};
  const url = `${developer.website}/en/games/${g.slug}/`, image = `${developer.website}/games/thumbs/${g.slug}.webp`;
  return {
    title: { absolute: `${g.title} | D Lucky X` },
    description: g.description,
    keywords: g.tags,
    alternates: { canonical: url },
    openGraph: { title: g.title, description: g.description, url, type: "website", locale: "en_US", images: [{ url: image, width: 480, height: 320 }] },
    twitter: { card: "summary_large_image", title: g.title, description: g.description, images: [image] },
  };
}

export default function GamePage({ params }: Props) {
  const g = getGame(params.slug);
  if (!g) notFound();
  const url = `${developer.website}/en/games/${g.slug}/`;
  const app = apps.find((a) => a.slug === g.app);
  const same = games.filter((x) => x.category === g.category), at = same.indexOf(g);
  const more = [...same.slice(at + 1), ...same.slice(0, at)].slice(0, 5);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": ["VideoGame", "WebApplication"], name: g.name, url, description: g.description, image: `${developer.website}/games/thumbs/${g.slug}.webp`, genre: g.category, gamePlatform: "Web browser", applicationCategory: "GameApplication", operatingSystem: "Any (web browser)", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, publisher: { "@id": `${developer.website}/#organization` }, inLanguage: "en" },
      { "@type": "FAQPage", mainEntity: g.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Free games", item: `${developer.website}/en/games/` },
        { "@type": "ListItem", position: 2, name: `${g.category} games`, item: `${developer.website}/en/games/category/${g.category.toLowerCase()}/` },
        { "@type": "ListItem", position: 3, name: g.name, item: url },
      ] },
    ],
  };

  return (
    <div className="bg-[#fafaf9] pt-20 pb-16 sm:pt-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div className="mx-auto max-w-5xl px-3 sm:px-6 lg:px-8">
        <div className="flex items-baseline gap-x-4">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-4xl">{g.name}</h1>
          <p className="hidden text-slate-600 sm:block">{g.short}</p>
          <Link href="/en/games/" className="inline-flex ml-auto min-h-[44px] shrink-0 items-center text-sm font-semibold text-emerald-800 underline underline-offset-4">All games</Link>
        </div>
        <div className="mt-1 sm:mt-4"><GamePlayer slug={g.slug} name={g.name} category={g.category} /></div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <article className="lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-slate-950">How to play {g.name}</h2>
            <ol className="mt-4 list-decimal space-y-2 pl-5 leading-relaxed text-slate-700">{g.how.map((s) => <li key={s}>{s}</li>)}</ol>
            <h2 className="mt-10 font-display text-2xl font-bold text-slate-950">{g.tips.heading}</h2>
            {g.tips.body.map((p) => <p key={p} className="mt-4 leading-relaxed text-slate-700">{p}</p>)}
            <h2 className="mt-10 font-display text-2xl font-bold text-slate-950">Common questions</h2>
            <dl className="mt-1">
              {g.faq.map(([q, a]) => <div key={q} className="mt-4"><dt className="font-semibold text-slate-950">{q}</dt><dd className="mt-1 leading-relaxed text-slate-700">{a}</dd></div>)}
            </dl>
          </article>
          <aside className="lg:col-span-5">
            <h2 className="font-display text-lg font-bold text-slate-950">Controls</h2>
            <table className="mt-3 w-full border-t border-slate-300 text-left text-sm">
              <tbody>{g.controls.map(([k, v]) => <tr key={k} className="border-b border-slate-200 align-top"><th scope="row" className="w-2/5 py-2.5 pr-3 font-semibold text-slate-900">{k}</th><td className="py-2.5 text-slate-700">{v}</td></tr>)}</tbody>
            </table>
            {app && (
              <div className="mt-8 rounded-xl border border-slate-300 bg-white p-5">
                <div className="flex items-center gap-3">
                  <Image src={app.icon} alt="" width={48} height={48} className="rounded-xl border border-slate-200" />
                  <p className="font-display font-bold text-slate-900">{app.name}</p>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{app.tagline}</p>
                <PlayClickLink href={playHref(app.playUrl, `game_${g.slug}`)} slug={app.slug} name={app.name} source={`game_${g.slug}`} className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-bold text-white hover:bg-slate-700">
                  Free on Google Play
                </PlayClickLink>
              </div>
            )}
          </aside>
        </div>

        <h2 className="mt-14 font-display text-2xl font-bold text-slate-950">
          <Link href={`/en/games/category/${g.category.toLowerCase()}/`} className="hover:text-emerald-800 hover:underline underline-offset-4">More {g.category.toLowerCase()} games</Link>
        </h2>
        <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-5">
          {more.map(({ slug, name, category, short, tags }) => <li key={slug}><Cover g={{ slug, name, category, short, tags }} /></li>)}
        </ul>
      </div>
    </div>
  );
}
