"use client";
import React, { useMemo, useState } from "react";
import { Stat, Textarea } from "@/components/ui/form";
import { syllables, wordsOf } from "@/lib/tools/x2";

const HAIKU = "Rain taps on the roof\nThe old cat sleeps by the stove\nMorning comes slowly";
const TONE = ["bg-slate-100 text-slate-800", "bg-emerald-50 text-emerald-900", "bg-emerald-100 text-emerald-950", "bg-amber-100 text-amber-950", "bg-orange-100 text-orange-950"];

export default function SyllableCounter() {
  const [t, setT] = useState(HAIKU);
  const rows = useMemo(() => t.split("\n").map((l) => wordsOf(l).map((w) => [w, syllables(w)] as const)).filter((r) => r.length), [t]);
  const all = rows.flat(), total = all.reduce((a, [, n]) => a + n, 0), sum = (r: (typeof rows)[number]) => r.reduce((a, [, n]) => a + n, 0);
  const haiku = rows.length === 3 && rows.map(sum).join("-") === "5-7-5";
  return (
    <div className="space-y-5">
      <Textarea label="Word, sentence or poem" value={t} onChange={(e) => setT(e.target.value)} rows={5} placeholder="Type an English word" />
      <div aria-live="polite" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="col-span-2"><Stat strong label="Syllables" value={total.toLocaleString()} /></div>
        <Stat label="Words" value={all.length.toLocaleString()} /><Stat label="Per word" value={all.length ? (total / all.length).toFixed(2) : "0"} />
      </div>
      {haiku && <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">5-7-5: this has the shape of a haiku.</p>}
      {rows.length > 0 && (
        <section>
          <h3 className="mb-2 font-semibold text-slate-900">Line by line</h3>
          <ol className="divide-y divide-slate-200 rounded-2xl border border-slate-200">
            {rows.slice(0, 200).map((r, i) => (
              <li key={i} className="flex items-start gap-3 p-3">
                <span className="w-10 shrink-0 pt-0.5 text-right font-display text-xl font-bold tabular-nums text-emerald-800" aria-label={`${sum(r)} syllables`}>{sum(r)}</span>
                <span className="flex min-w-0 flex-wrap gap-1.5">{r.slice(0, 300).map(([w, n], k) => <span key={k} className={`inline-flex max-w-full items-baseline gap-1.5 break-all rounded-lg px-2 py-1 text-[15px] ${TONE[Math.min(4, Math.max(0, n - 1))]}`}>{w}<span className="text-xs font-bold">{n || "?"}</span></span>)}</span>
              </li>
            ))}
          </ol>
          {all.some(([, n]) => !n) && <p className="mt-2 text-sm text-slate-600">Numbers and other scripts are marked ? and not counted. Write 12 as “twelve” to include it.</p>}
        </section>
      )}
    </div>
  );
}
