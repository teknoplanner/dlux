"use client";
import React, { useState } from "react";
import { Search, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/form";
import { Fade, LiveError, Skeleton, Source, useLive } from "./shared";

type Def = { definition: string; example?: string; synonyms: string[]; antonyms: string[] };
type Entry = { word: string; phonetic?: string; phonetics: { text?: string; audio?: string }[]; meanings: { partOfSpeech: string; definitions: Def[]; synonyms: string[]; antonyms: string[] }[] };
const NOT_FOUND = "nf";

async function lookup(w: string, signal: AbortSignal): Promise<Entry[]> {
  const r = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(w)}`, { signal });
  if (r.status === 404) throw new Error(NOT_FOUND);
  if (!r.ok) throw new Error(`The dictionary service answered with an error (${r.status}). Try again shortly.`);
  return r.json();
}

export default function EnglishDictionary() {
  const [input, setInput] = useState(""), [word, setWord] = useState("");
  const { data, err, loading, reload } = useLive<Entry[]>(word ? (s) => lookup(word, s) : null, word);
  const go = (w: string) => { const t = w.trim().toLowerCase(); if (t) { setInput(t); setWord(t); } };
  const e = word && data && data[0]?.word.toLowerCase() === word ? data : null;
  const audio = e?.flatMap((x) => x.phonetics).find((p) => p.audio)?.audio;
  const phon = e?.[0].phonetic || e?.flatMap((x) => x.phonetics).find((p) => p.text)?.text;
  const meanings = e?.flatMap((x) => x.meanings) ?? [];
  const syn = [...new Set(meanings.flatMap((m) => [...m.synonyms, ...m.definitions.flatMap((d) => d.synonyms)]))].slice(0, 14);
  const ant = [...new Set(meanings.flatMap((m) => [...m.antonyms, ...m.definitions.flatMap((d) => d.antonyms)]))].slice(0, 10);
  const Chips = ({ words }: { words: string[] }) => (
    <ul className="flex flex-wrap gap-2">{words.map((w) => <li key={w}><button type="button" onClick={() => go(w)} className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 transition-colors hover:border-emerald-600 hover:text-emerald-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/15">{w}</button></li>)}</ul>
  );

  return (
    <div className="space-y-5">
      <form className="flex gap-2" onSubmit={(ev) => { ev.preventDefault(); go(input); }}>
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">English word</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input value={input} onChange={(ev) => setInput(ev.target.value)} placeholder="Type an English word" autoCapitalize="none" spellCheck={false} className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 text-[15px] text-slate-900 shadow-sm hover:border-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/15" />
        </label>
        <Button type="submit" disabled={!input.trim()}>Look up</Button>
      </form>

      <div aria-live="polite">
        {!word && <div className="space-y-2"><p className="text-sm text-slate-600">Try one of these:</p><Chips words={["serendipity", "resilient", "ubiquitous", "eloquent", "meticulous"]} /></div>}
        {word && loading && <div className="space-y-3"><Skeleton className="h-16" /><Skeleton className="h-40" /></div>}
        {word && !loading && err === NOT_FOUND && <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">No definition found for “{word}”. Check the spelling, or try the base form (run instead of running).</p>}
        {word && !loading && err && err !== NOT_FOUND && <LiveError msg={err} retry={reload} />}
        {e && !loading && (
          <Fade key={word} className="space-y-5">
            <header className="flex items-center gap-4">
              <div className="min-w-0 flex-1">
                <h3 className="break-words font-display text-4xl font-bold text-slate-900">{e[0].word}</h3>
                {phon && <p className="text-lg text-emerald-800">{phon}</p>}
              </div>
              {audio && <Button variant="secondary" aria-label={`Play pronunciation of ${e[0].word}`} onClick={() => new Audio(audio).play()}><Volume2 className="h-5 w-5" /></Button>}
            </header>
            {meanings.map((m, i) => (
              <section key={i}>
                <h4 className="mb-2 flex items-center gap-3 font-semibold italic text-slate-900">{m.partOfSpeech}<span className="h-px flex-1 bg-slate-200" aria-hidden /></h4>
                <ol className="list-decimal space-y-2.5 pl-5 text-slate-800 marker:text-slate-400">
                  {m.definitions.slice(0, 5).map((d, j) => (
                    <li key={j}>{d.definition}{d.example && <span className="mt-0.5 block text-sm text-slate-500">“{d.example}”</span>}</li>
                  ))}
                </ol>
              </section>
            ))}
            {syn.length > 0 && <section><h4 className="mb-2 font-semibold text-slate-900">Synonyms</h4><Chips words={syn} /></section>}
            {ant.length > 0 && <section><h4 className="mb-2 font-semibold text-slate-900">Opposites</h4><Chips words={ant} /></section>}
          </Fade>
        )}
      </div>
      <Source>Definitions from the <a className="underline" href="https://dictionaryapi.dev/" target="_blank" rel="noopener">Free Dictionary API</a>, based on Wiktionary (CC BY-SA 3.0).</Source>
    </div>
  );
}
