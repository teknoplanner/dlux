"use client";
import React, { useState } from "react";
import { Button, Input } from "@/components/ui/form";
import { crossPattern } from "@/lib/tools/x2";
import { Fade, LiveError, Skeleton, Source, useLive } from "../live/shared";
import { A, datamuse, Empty } from "./shared";

const define = (defs?: string[]) => defs?.map((d) => d.split("\t").pop()!.trim()).find((d) => !/^Terms relating|^\(heading\)|vulgar|offensive|derogatory|slur|obsolete/i.test(d));

export default function CrosswordSolver() {
  const [pat, setPat] = useState("t?l?p"), [clue, setClue] = useState("spring flower"), [q, setQ] = useState({ sp: "t?l?p", clue: "spring flower" });
  const sp = crossPattern(pat), same = q.sp === sp && q.clue === clue.trim();
  const { data, err, loading, reload } = useLive((s) => datamuse({ ...(q.sp && { sp: q.sp }), ...(q.clue && { ml: q.clue }), md: "d", max: "60" }, s)
    .then((l) => l.filter((x) => !q.sp || x.word.length === q.sp.length)), JSON.stringify(q));
  return (
    <div className="space-y-5">
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (sp || clue.trim()) setQ({ sp, clue: clue.trim() }); }}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Letters you have" hint="? for a gap" value={pat} maxLength={25} onChange={(e) => setPat(e.target.value)} autoCapitalize="none" autoComplete="off" spellCheck={false} className="[&_input]:font-mono [&_input]:text-lg [&_input]:tracking-widest" />
          <Input label="Clue" hint="optional" value={clue} maxLength={80} onChange={(e) => setClue(e.target.value)} />
        </div>
        {sp && (
          <div className="flex flex-wrap gap-1" role="img" aria-label={`${sp.length} letters: ${[...sp].map((c) => (c === "?" ? "blank" : c)).join(", ")}`}>
            {[...sp].map((c, i) => <span key={i} className={`flex h-9 w-9 items-center justify-center border border-slate-500 font-display text-lg font-bold uppercase ${c === "?" ? "bg-slate-50" : "bg-emerald-50 text-emerald-900"}`}>{c === "?" ? "" : c}</span>)}
            <span className="self-center pl-2 text-sm text-slate-600">{sp.length} letters</span>
          </div>
        )}
        <Button type="submit" disabled={(!sp && !clue.trim()) || same} className="w-full sm:w-auto">Find answers</Button>
      </form>
      <div aria-live="polite">
        {loading && <Skeleton className="h-48" />}
        {!loading && err && <LiveError msg={err} retry={reload} />}
        {!loading && !err && data && (data.length ? (
          <Fade key={JSON.stringify(q)} className="space-y-3">
            <p className="text-sm text-slate-600">{data.length} possible answer{data.length === 1 ? "" : "s"}{q.clue ? ", best match for the clue first" : ", common words first"}.</p>
            <ol className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200">
              {data.map((x, i) => (
                <li key={x.word} className={`grid gap-1 p-3.5 sm:grid-cols-[11rem_1fr] sm:gap-4 ${i === 0 ? "bg-emerald-50" : "bg-white"}`}>
                  <span className={`break-words font-mono font-bold uppercase tracking-wider ${i === 0 ? "text-2xl text-emerald-900" : "text-lg text-slate-900"}`}>{x.word}</span>
                  <span className="self-center break-words text-sm text-slate-700">{define(x.defs) ?? <span className="text-slate-500">No definition on file</span>}</span>
                </li>
              ))}
            </ol>
          </Fade>
        ) : <Empty>No match. Check the known letters, shorten the clue to its key word, or leave the clue empty.</Empty>)}
      </div>
      <Source>Your letters and clue are sent to the <A href="https://www.datamuse.com/api/">Datamuse API</A>, which supplies the words and definitions.</Source>
    </div>
  );
}
