"use client";
import React, { useEffect, useState } from "react";
import { ArrowLeft, Tv } from "lucide-react";
import { Button, Select } from "@/components/ui/form";
import { getJSON } from "@/lib/tools/live";
import { countdown } from "@/lib/tools/x1";
import { Source } from "../live/shared";
import { A, Card, Chips, H, Hero, Note, SearchForm, State, useKeyed, useNow } from "./shared";

type Ep = { id: number; name: string; season: number; number: number | null; airdate: string; airstamp: string | null; runtime: number | null; rating?: { average: number | null } };
type Show = { id: number; url: string; name: string; genres: string[]; status: string; premiered: string | null; ended: string | null; averageRuntime: number | null; rating: { average: number | null }; network: { name: string } | null; webChannel: { name: string } | null; image: { medium: string } | null; summary: string | null; schedule: { time: string; days: string[] }; _embedded?: { episodes: Ep[]; nextepisode?: Ep } };
// Summaries arrive as HTML. Parse without running anything and keep the text only.
const plain = (h: string | null) => (h ? new DOMParser().parseFromString(h, "text/html").body.textContent ?? "" : "");
const code = (e: Ep) => `S${String(e.season).padStart(2, "0")}${e.number === null ? " special" : `E${String(e.number).padStart(2, "0")}`}`;
const day = (e: Ep) => { const d = e.airstamp ? new Date(e.airstamp) : e.airdate ? new Date(`${e.airdate}T12:00`) : null; return d ? d.toLocaleDateString("en", { year: "numeric", month: "short", day: "numeric" }) : "To be announced"; };
const Poster = ({ s, big }: { s: Show; big?: boolean }) => { const c = big ? "h-44 w-[7.8rem]" : "h-24 w-[4.2rem]"; return s.image?.medium?.startsWith("https://")
  // eslint-disable-next-line @next/next/no-img-element
  ? <img src={s.image.medium} alt="" loading="lazy" className={`${c} shrink-0 rounded-lg bg-slate-100 object-cover`} /> : <span className={`${c} flex shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500`}><Tv className="h-6 w-6" aria-hidden /></span>; };

export default function TvGuide() {
  const [input, setInput] = useState(""), [q, setQ] = useState(""), [id, setId] = useState(83), [season, setSeason] = useState(0), now = useNow();
  const go = (t: string) => { setInput(t); setQ(t.trim()); setId(0); };
  const found = useKeyed(q ? (s) => getJSON<{ show: Show }[]>(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q)}`, s).then((d) => d.map((x) => x.show)) : null, q);
  const r = useKeyed(id ? (s) => getJSON<Show>(`https://api.tvmaze.com/shows/${id}?embed[]=nextepisode&embed[]=episodes`, s) : null, String(id));
  useEffect(() => setSeason(0), [id]);
  return (
    <div className="space-y-5">
      <SearchForm label="TV show" value={input} onChange={setInput} onSubmit={() => go(input)} placeholder="Search a TV show" />
      <Chips items={["Doctor Who", "One Piece", "Grey's Anatomy", "Breaking Bad"]} onPick={go} />
      {!id ? (
        <State r={found} sk="h-96">{(list) => list.length === 0 ? <Note>No show matches “{q}”. Try the original title or fewer words.</Note> : (
          <ul className={`live-in divide-y divide-slate-100 ${Card}`}>{list.map((s) => (
            <li key={s.id}><button type="button" onClick={() => setId(s.id)} className="flex w-full items-center gap-4 px-3 py-3 text-left transition-colors hover:bg-emerald-50 focus:outline-none focus-visible:bg-emerald-100 sm:px-4"><Poster s={s} /><span className="min-w-0"><span className="block font-semibold text-slate-900">{s.name}</span><span className="block text-sm text-slate-600">{[s.premiered?.slice(0, 4), s.network?.name ?? s.webChannel?.name, s.status].filter(Boolean).join(", ")}</span><span className="block text-xs text-slate-600">{s.genres.join(", ")}</span></span></button></li>
          ))}</ul>
        )}</State>
      ) : (
        <State r={r} sk="h-[560px]">{(s) => {
          const eps = s._embedded?.episodes ?? [], nx = s._embedded?.nextepisode, seasons = [...new Set(eps.map((e) => e.season))], sel = seasons.includes(season) ? season : nx?.season ?? seasons[seasons.length - 1], at = nx?.airstamp ? Date.parse(nx.airstamp) : 0, last = [...eps].reverse().find((e) => e.airstamp && Date.parse(e.airstamp) < now);
          return (
            <div className="live-in space-y-5">
              {q && <Button variant="secondary" onClick={() => setId(0)}><ArrowLeft className="h-4 w-4" />Back to results</Button>}
              <header className="flex gap-4"><Poster s={s} big /><div className="min-w-0"><h3 className="break-words font-display text-2xl font-bold text-slate-900 sm:text-3xl">{s.name}</h3><p className="mt-1 text-sm text-slate-600">{[s.network?.name ?? s.webChannel?.name, s.premiered && `${s.premiered.slice(0, 4)} to ${s.ended?.slice(0, 4) ?? "today"}`, s.averageRuntime && `${s.averageRuntime} min`].filter(Boolean).join(", ")}</p><p className="text-sm text-slate-600">{s.genres.join(", ")}</p><p className="mt-2 flex flex-wrap gap-2 text-sm"><span className="rounded-lg bg-slate-900 px-2.5 py-1 font-semibold text-white">{s.status}</span>{s.rating.average && <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-800">{s.rating.average} of 10</span>}</p></div></header>
              {nx && at > now && now > 0 ? <div aria-live="off"><Hero label={`Next episode: ${code(nx)}, ${nx.name}`} value={countdown(at - now)}>{new Date(at).toLocaleString("en", { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" })} in your time zone.</Hero></div>
                : <Hero label="Next episode" value={s.status === "Ended" ? "Show has ended" : "No date yet"}>{last ? `Last episode: ${code(last)}, ${last.name}, ${day(last)}.` : "No episodes have aired yet."}</Hero>}
              {s.summary && <p className="leading-relaxed text-slate-700">{plain(s.summary)}</p>}
              {seasons.length > 0 && <section className="space-y-3">
                <Select label={`Season (${eps.length} episodes in ${seasons.length} season${seasons.length > 1 ? "s" : ""})`} value={sel} onChange={setSeason} options={[...seasons].reverse().map((n) => [n, `Season ${n}`] as const)} />
                <H>Season {sel} episodes</H>
                <ol className={`divide-y divide-slate-100 ${Card}`}>{eps.filter((e) => e.season === sel).map((e) => { const soon = !e.airstamp || Date.parse(e.airstamp) > now; return <li key={e.id} className={`grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-baseline gap-3 px-3 py-2.5 text-sm sm:px-4 ${e.id === nx?.id ? "bg-emerald-50" : ""}`}><span className="font-semibold tabular-nums text-slate-600">{e.number ?? "SP"}</span><span className="font-semibold text-slate-900">{e.name}</span><span className="text-right text-slate-600">{day(e)}{soon ? <span className="block text-xs font-semibold text-emerald-800">upcoming</span> : e.rating?.average ? <span className="block text-xs">{e.rating.average} of 10</span> : null}</span></li>; })}</ol>
              </section>}
              {s.url.startsWith("https://") && <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-emerald-800 underline">{s.name} on TVmaze</a>}
            </div>
          );
        }}</State>
      )}
      <Source>Data from <A href="https://www.tvmaze.com/">TVmaze</A>, licensed under <A href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA</A>. Your search words are sent there. Times are for the original broadcast; streaming in your country can differ.</Source>
    </div>
  );
}
