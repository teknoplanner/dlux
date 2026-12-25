"use client";
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fieldClass } from "@/components/ui/form";

export type GameCard = { slug: string; name: string; category: string; short: string; tags: string[] };

// Covers are real screenshots of each game, so the list shows what you will actually play.
export const Cover: React.FC<{ g: GameCard; big?: boolean; eager?: boolean }> = ({ g, big, eager }) => (
  <Link href={`/en/games/${g.slug}/`} className="group block rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700">
    <span className="block overflow-hidden rounded-xl border border-slate-900/10 bg-stone-200">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/games/thumbs/${g.slug}.webp`} alt="" width={480} height={320} loading={eager ? "eager" : "lazy"} decoding="async" className="aspect-[3/2] w-full object-cover transition-transform duration-200 group-hover:scale-[1.04] motion-reduce:transform-none" />
    </span>
    <span className={`mt-2.5 block font-display font-bold leading-snug text-slate-950 group-hover:text-emerald-800 ${big ? "text-xl" : "text-base"}`}>{g.name}</span>
    <span className="mt-0.5 block text-sm leading-snug text-slate-600">{g.short}</span>
  </Link>
);

export default function GameBrowser({ games, categories, featured }: { games: GameCard[]; categories: string[]; featured: string[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [recent, setRecent] = useState<GameCard[]>([]);
  useEffect(() => {
    try { setRecent((localStorage.getItem("dlx-recent") ?? "").split(",").flatMap((s) => games.find((g) => g.slug === s) ?? [])); } catch { /* storage blocked */ }
  }, [games]);
  const list = useMemo(() => {
    const w = q.toLowerCase().split(/\s+/).filter(Boolean);
    return games.filter((g) => (cat === "All" || g.category === cat) && w.every((x) => `${g.name} ${g.short} ${g.category} ${g.tags.join(" ")}`.toLowerCase().includes(x)));
  }, [games, q, cat]);
  const browsing = !q && cat === "All";

  return (
    <>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: chess, word, bowling" aria-label="Search games" className={`${fieldClass} sm:max-w-md`} />
        <button type="button" onClick={() => router.push(`/en/games/${games[Math.floor(Math.random() * games.length)].slug}/`)} className="min-h-[44px] shrink-0 rounded-lg bg-slate-900 px-5 text-sm font-bold text-white hover:bg-slate-700">
          Pick one for me
        </button>
      </div>
      <div role="group" aria-label="Filter by type" className="mt-4 flex flex-wrap gap-x-1 gap-y-1 border-b border-slate-300">
        {["All", ...categories].map((c) => (
          <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={`-mb-px min-h-[44px] border-b-[3px] px-3 text-sm font-semibold ${cat === c ? "border-emerald-700 text-slate-950" : "border-transparent text-slate-600 hover:text-slate-950"}`}>
            {c} <span className="font-normal tabular-nums text-slate-600">{c === "All" ? games.length : games.filter((g) => g.category === c).length}</span>
          </button>
        ))}
      </div>

      {browsing ? (
        <>
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 lg:grid-cols-4 lg:gap-x-6">
            {featured.map((s) => games.find((g) => g.slug === s)).map((g) => g && <li key={g.slug}><Cover g={g} big eager /></li>)}
          </ul>
          {recent.length > 0 && (
            <section className="mt-12 rounded-xl bg-emerald-900 px-5 py-5 text-white" aria-labelledby="recent">
              <h2 id="recent" className="font-display text-lg font-bold">Played lately on this device</h2>
              <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
                {recent.map((g) => <li key={g.slug}><Link href={`/en/games/${g.slug}/`} className="inline-flex min-h-[40px] items-center font-semibold underline decoration-emerald-400 underline-offset-4 hover:decoration-white">{g.name}</Link></li>)}
              </ul>
            </section>
          )}
          {categories.map((c) => (
            <section key={c} className="mt-14" aria-labelledby={`cat-${c}`}>
              <h2 id={`cat-${c}`} className="font-display text-2xl font-bold text-slate-950 sm:text-3xl">
                <Link href={`/en/games/category/${c.toLowerCase()}/`} className="hover:text-emerald-800 hover:underline underline-offset-4">{c} games</Link>
              </h2>
              <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-5">
                {games.filter((g) => g.category === c).map((g) => <li key={g.slug}><Cover g={g} /></li>)}
              </ul>
            </section>
          ))}
        </>
      ) : list.length ? (
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-5">{list.map((g) => <li key={g.slug}><Cover g={g} /></li>)}</ul>
      ) : (
        <div className="mt-10">
          <p className="font-semibold text-slate-900">No game matches “{q}”.</p>
          <button type="button" onClick={() => { setQ(""); setCat("All"); }} className="mt-1 min-h-[44px] font-semibold text-emerald-800 underline underline-offset-4">Show all games</button>
        </div>
      )}
    </>
  );
}
