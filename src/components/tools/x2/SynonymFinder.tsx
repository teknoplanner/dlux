"use client";
import React, { useState } from "react";
import { Segmented } from "@/components/ui/form";
import { Fade, LiveError, Skeleton, Source, useLive } from "../live/shared";
import { A, Chips, datamuse, type DmWord, Empty, WordForm } from "./shared";

type Pos = "all" | "n" | "v" | "adj" | "adv";

export default function SynonymFinder() {
  const [input, setInput] = useState("happy"), [word, setWord] = useState("happy"), [pos, setPos] = useState<Pos>("all");
  const { data, err, loading, reload } = useLive((s) => Promise.all([
    datamuse({ rel_syn: word, md: "p", max: "80" }, s), datamuse({ ml: word, md: "p", max: "200" }, s), datamuse({ rel_ant: word, md: "p", max: "40" }, s),
  ]).then(([syn, ml, ant]) => { const known = new Set([...syn, ...ant].map((x) => x.word)), rank = new Map(ml.map((x, i) => [x.word, i])), at = (x: DmWord) => rank.get(x.word) ?? 999; // synonyms arrive A to Z, so the closest go first
    return { word, syn: [...syn].sort((a, b) => at(a) - at(b)), ml: ml.filter((x) => !known.has(x.word)).slice(0, 80), ant }; }), word);
  const go = (w: string) => { setInput(w); setWord(w.toLowerCase()); };
  const pick = (l: DmWord[]) => l.filter((x) => pos === "all" || x.tags?.includes(pos)).map((x) => x.word);
  const parts: [string, string, string[]][] = data ? [["Synonyms", "Same or nearly the same meaning", pick(data.syn)], ["Similar words", "Close in meaning, check the fit before you swap", pick(data.ml)], ["Antonyms", "Opposite meaning", pick(data.ant)]] : [];
  return (
    <div className="space-y-5">
      <WordForm label="Word or short phrase" value={input} onChange={setInput} onGo={go} button="Find synonyms" />
      <Segmented label="Show" value={pos} onChange={setPos} options={[["all", "All"], ["adj", "Adjectives"], ["n", "Nouns"], ["v", "Verbs"], ["adv", "Adverbs"]]} />
      <div aria-live="polite">
        {loading && <div className="space-y-3"><Skeleton className="h-10" /><Skeleton className="h-40" /></div>}
        {!loading && err && <LiveError msg={err} retry={reload} />}
        {!loading && !err && data && (
          <Fade key={data.word} className="space-y-6">
            <p className="font-display text-2xl font-bold text-slate-900">Other words for “{data.word}”</p>
            {parts.map(([h, sub, words]) => words.length > 0 && (
              <section key={h}>
                <h3 className="font-semibold text-slate-900">{h} <span className="text-sm font-normal text-slate-500">({words.length})</span></h3>
                <p className="mb-2 text-sm text-slate-600">{sub}</p>
                <Chips key={data.word + pos} words={words} onPick={go} />
              </section>
            ))}
            {parts.every((p) => !p[2].length) && <Empty>{pos === "all" ? "Nothing found. Check the spelling or try the base form of the word." : "No words of this type. Choose All to see the rest."}</Empty>}
          </Fade>
        )}
      </div>
      <Source>The word you look up is sent to the <A href="https://www.datamuse.com/api/">Datamuse API</A>, which draws on WordNet and other sources. Select any result to look that word up next.</Source>
    </div>
  );
}
