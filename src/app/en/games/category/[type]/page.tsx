import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cover } from "@/components/games/GameBrowser";
import { developer } from "@/data/apps";
import { categoryInfo } from "@/data/game-categories";
import { games } from "@/data/games";

type Props = { params: { type: string } };

export const dynamicParams = false;
export const generateStaticParams = () => categoryInfo.map((c) => ({ type: c.path }));

export function generateMetadata({ params }: Props): Metadata {
  const c = categoryInfo.find((x) => x.path === params.type);
  if (!c) return {};
  const url = `${developer.website}/en/games/category/${c.path}/`;
  const cover = games.find((g) => g.category === c.name);
  return {
    title: { absolute: `${c.title} | D Lucky X` },
    description: c.description,
    alternates: { canonical: url },
    openGraph: { title: c.title, description: c.description, url, type: "website", locale: "en_US", images: cover && [{ url: `${developer.website}/games/thumbs/${cover.slug}.webp`, width: 480, height: 320 }] },
  };
}

export default function GameCategoryPage({ params }: Props) {
  const c = categoryInfo.find((x) => x.path === params.type);
  if (!c) notFound();
  const list = games.filter((g) => g.category === c.name);
  const root = `${developer.website}/en/games/`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "CollectionPage", name: c.h1, description: c.description, url: `${root}category/${c.path}/`, inLanguage: "en",
        mainEntity: { "@type": "ItemList", itemListElement: list.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: `${root}${g.slug}/`, name: g.name })) } },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Free games", item: root },
        { "@type": "ListItem", position: 2, name: c.h1, item: `${root}category/${c.path}/` },
      ] },
    ],
  };
  return (
    <div className="bg-[#fafaf9] pt-24 pb-20 sm:pt-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl">{c.h1}</h1>
        {c.intro.map((p) => <p key={p} className="mt-3 max-w-2xl leading-relaxed text-slate-700">{p}</p>)}
        <ul className="mt-9 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-5">
          {list.map(({ slug, name, category, short, tags }, i) => <li key={slug}><Cover g={{ slug, name, category, short, tags }} eager={i < 5} /></li>)}
        </ul>
        <nav aria-label="Other types of games" className="mt-14 flex flex-wrap gap-x-6 border-t border-slate-300 pt-4">
          <Link href="/en/games/" className="inline-flex min-h-[44px] items-center font-semibold text-emerald-800 underline underline-offset-4">All games</Link>
          {categoryInfo.filter((x) => x !== c).map((x) => <Link key={x.path} href={`/en/games/category/${x.path}/`} className="inline-flex min-h-[44px] items-center font-semibold text-emerald-800 underline underline-offset-4">{x.name}</Link>)}
        </nav>
      </div>
    </div>
  );
}
