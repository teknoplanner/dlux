"use client";
import React, { useState } from "react";
import { Laugh } from "lucide-react";
import { Button, CopyButton } from "@/components/ui/form";
import { Fade, LiveError, Skeleton, Source, useLive } from "../live/shared";
import { A, Empty, WordForm } from "./shared";

type Joke = { id: string; joke: string };
async function api<T>(path: string, signal: AbortSignal): Promise<T> {
  const r = await fetch(`https://icanhazdadjoke.com/${path}`, { signal, cache: "no-store", headers: { Accept: "application/json" } });
  if (!r.ok) throw new Error(r.status === 429 ? "The joke service is busy right now. Wait a minute and try again." : `The joke service answered with an error (${r.status}). Try again shortly.`);
  return r.json();
}
const isJoke = (j: Joke) => typeof j?.joke === "string";

export default function DadJoke() {
  const [n, setN] = useState(0), [input, setInput] = useState(""), [term, setTerm] = useState("");
  const one = useLive((s) => api<Joke>("", s).then((j) => { if (!isJoke(j)) throw new Error("The joke service sent an empty answer. Try again."); return j; }), String(n));
  const many = useLive(term ? (s) => api<{ results: Joke[]; total_jokes: number }>(`search?limit=20&term=${encodeURIComponent(term)}`, s).then((d) => ({ list: (d.results ?? []).filter(isJoke), total: d.total_jokes, term })) : null, term);
  return (
    <div className="space-y-7">
      <div className="space-y-4">
        <div aria-live="polite" className="flex min-h-[11rem] items-center rounded-2xl border border-emerald-200 bg-emerald-50 p-6 sm:p-8">
          {one.err ? <div className="w-full"><LiveError msg={one.err} retry={one.reload} /></div> : one.loading || !one.data ? <Skeleton className="h-20 w-full bg-emerald-100" />
            : <Fade key={one.data.id}><p className="whitespace-pre-line break-words font-display text-2xl font-bold leading-snug text-emerald-950 sm:text-3xl">{one.data.joke}</p></Fade>}
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex"><Button onClick={() => setN(n + 1)} disabled={one.loading}><Laugh className="hidden h-4 w-4 sm:block" />Another joke</Button><CopyButton text={one.data?.joke ?? ""} /></div>
      </div>
      <section className="space-y-4 border-t border-slate-200 pt-6">
        <h3 className="font-semibold text-slate-900">Find a joke about something</h3>
        <WordForm label="Topic" placeholder="cat, coffee, school" value={input} onChange={setInput} onGo={setTerm} button="Search" />
        <div aria-live="polite">
          {term && many.loading && <Skeleton className="h-32" />}
          {term && !many.loading && many.err && <LiveError msg={many.err} retry={many.reload} />}
          {term && !many.loading && !many.err && many.data && (many.data.list.length ? (
            <Fade key={many.data.term}>
              <p className="mb-2 text-sm text-slate-600">{many.data.total} joke{many.data.total === 1 ? "" : "s"} with “{many.data.term}”{many.data.total > many.data.list.length && `, first ${many.data.list.length} shown`}</p>
              <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200">
                {many.data.list.map((j) => <li key={j.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"><p className="min-w-0 whitespace-pre-line break-words text-slate-900">{j.joke}</p><CopyButton text={j.joke} className="shrink-0 self-start sm:self-center" /></li>)}
              </ul>
            </Fade>
          ) : <Empty>No joke with “{many.data.term}”. Try a shorter or more common word.</Empty>)}
        </div>
      </section>
      <Source>Jokes from <A href="https://icanhazdadjoke.com/">icanhazdadjoke.com</A>. Only your search word is sent there.</Source>
    </div>
  );
}
