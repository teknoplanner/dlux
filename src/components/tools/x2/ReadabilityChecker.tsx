"use client";
import React, { useMemo, useState } from "react";
import { Stat, Textarea } from "@/components/ui/form";
import { easeBand, readability, wordsOf } from "@/lib/tools/x2";

const SAMPLE = `Most people skim before they read. Short sentences help them decide whether your page is worth the time.

When a sentence keeps going, adding one condition after another and then a side note about something that only matters to a few readers, people lose the thread and have to go back to the start to find out what it was about. Split it. Your readers will thank you.`;
const LONG = 25, VERY = 35;

export default function ReadabilityChecker() {
  const [t, setT] = useState(SAMPLE), r = useMemo(() => readability(t), [t]);
  const band = r && easeBand(r.ease), pos = r ? Math.max(0, Math.min(100, r.ease)) : 0, g = (n: number) => Math.max(0, n).toFixed(1);
  const long = r ? r.sentences.filter((s) => wordsOf(s).length >= LONG).length : 0;
  return (
    <div className="space-y-5">
      <Textarea label="Your text" value={t} onChange={(e) => setT(e.target.value)} rows={8} placeholder="Paste at least 100 words for a steady score" />
      <div aria-live="polite" className="space-y-5">
        {!r || !band ? <p className="text-sm text-slate-600">Type or paste some text to see its scores.</p> : <>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <p className="text-sm text-slate-700">Flesch Reading Ease</p>
            <div className="flex flex-wrap items-baseline gap-x-4"><p className="font-display text-5xl font-bold tabular-nums text-emerald-950">{r.ease.toFixed(0)}</p><p className="font-display text-xl font-bold text-slate-900">{band[0]}</p><p className="text-sm text-slate-700">US level: {band[1]}</p></div>
            <div className="relative mt-4 h-3 rounded-full bg-gradient-to-r from-rose-400 via-amber-300 to-emerald-600" role="img" aria-label={`${r.ease.toFixed(0)} on a scale from 0, very hard, to 100, very easy`}><span className="live-bar absolute top-1/2 h-6 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-slate-900 shadow" style={{ left: `${pos}%` }} /></div>
            <div className="mt-1.5 flex justify-between text-xs text-slate-600"><span>0 hard</span><span>60 plain English</span><span>100 easy</span></div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Flesch-Kincaid grade" value={g(r.grade)} /><Stat label="Gunning Fog" value={g(r.fog)} /><Stat label="SMOG" value={g(r.smog)} /><Stat label="Words per sentence" value={g(r.words / r.sentences.length)} />
            <Stat label="Words" value={r.words.toLocaleString()} /><Stat label="Sentences" value={r.sentences.length.toLocaleString()} /><Stat label="Words with 3+ syllables" value={r.poly.toLocaleString()} /><Stat label="Syllables per word" value={(r.syllables / r.words).toFixed(2)} />
          </div>
          {(r.words < 100 || r.sentences.length < 30) && <p className="text-sm text-slate-600">{r.words < 100 ? "Under 100 words, scores can jump a lot from one word to the next. " : ""}{r.sentences.length < 30 ? "SMOG was designed for 30 sentences or more, so treat it as a rough guide here." : ""}</p>}
          <section>
            <h3 className="font-semibold text-slate-900">{long ? `${long} long sentence${long > 1 ? "s" : ""} to look at` : "No long sentences"}</h3>
            <p className="mb-2 mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600"><span><mark className="rounded bg-amber-100 px-1 text-slate-900">{LONG} to {VERY - 1} words</mark></span><span><mark className="rounded bg-rose-100 px-1 text-slate-900 underline decoration-rose-500 decoration-wavy underline-offset-4">{VERY} words or more</mark></span></p>
            <div className="max-h-[420px] overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-white p-4 leading-relaxed text-slate-800">
              {r.sentences.map((s, i) => { const n = wordsOf(s).length; return <React.Fragment key={i}>{n >= LONG ? <mark title={`${n} words`} className={`rounded px-0.5 text-slate-900 ${n >= VERY ? "bg-rose-100 underline decoration-rose-500 decoration-wavy underline-offset-4" : "bg-amber-100"}`}>{s.trimEnd()}</mark> : s.trimEnd()} </React.Fragment>; })}
            </div>
          </section>
        </>}
      </div>
    </div>
  );
}
