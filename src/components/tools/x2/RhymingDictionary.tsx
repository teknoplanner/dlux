"use client";
import React, { useState } from "react";
import { Fade, LiveError, Skeleton, Source, useLive } from "../live/shared";
import { A, Chips, datamuse, type DmWord, Empty, WordForm } from "./shared";

function group(list: DmWord[]) {
  const g = new Map<number, string[]>();
  for (const w of list) { const n = w.numSyllables ?? 0; g.set(n, [...(g.get(n) ?? []), w.word]); }
  return [...g].sort((a, b) => a[0] - b[0]);
}

export default function RhymingDictionary() {
  const [input, setInput] = useState("time"), [word, setWord] = useState("time");
  const { data, err, loading, reload } = useLive(
    (s) => Promise.all([datamuse({ rel_rhy: word, md: "s", max: "150" }, s), datamuse({ rel_nry: word, md: "s", max: "60" }, s)]).then(([perfect, near]) => ({ word, perfect, near })), word);
  const go = (w: string) => { setInput(w); setWord(w.toLowerCase()); };
  const Groups = ({ list }: { list: DmWord[] }) => (
    <div className="space-y-4">
      {group(list).map(([n, words]) => (
        <section key={n}>
          <h4 className="mb-2 flex items-center gap-3 text-sm font-semibold text-slate-700">{n ? `${n} syllable${n > 1 ? "s" : ""}` : "Other"}<span className="h-px flex-1 bg-slate-200" aria-hidden /></h4>
          <Chips words={words} onPick={go} />
        </section>
      ))}
    </div>
  );
  return (
    <div className="space-y-5">
      <WordForm label="Word to rhyme" value={input} onChange={setInput} onGo={go} button="Find rhymes" />
      <div aria-live="polite">
        {loading && <div className="space-y-3"><Skeleton className="h-10" /><Skeleton className="h-40" /></div>}
        {!loading && err && <LiveError msg={err} retry={reload} />}
        {!loading && !err && data && (
          <Fade key={data.word} className="space-y-7">
            <p className="font-display text-2xl font-bold text-slate-900">{data.perfect.length ? <><span className="text-emerald-800">{data.perfect.length}</span> rhymes for “{data.word}”</> : <>No perfect rhyme for “{data.word}”</>}</p>
            {data.perfect.length > 0 && <Groups list={data.perfect} />}
            {data.near.length > 0 && <div><h3 className="mb-3 font-display text-xl font-bold text-slate-900">Near rhymes</h3><Groups list={data.near} /></div>}
            {!data.perfect.length && !data.near.length && <Empty>Nothing found. Check the spelling, or try one word instead of a phrase.</Empty>}
          </Fade>
        )}
      </div>
      <Source>The word you look up is sent to the <A href="https://www.datamuse.com/api/">Datamuse API</A>, which supplies the rhymes. Select any result to rhyme that word next.</Source>
    </div>
  );
}
