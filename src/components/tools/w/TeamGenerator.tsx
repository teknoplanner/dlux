"use client";
import React, { useState } from "react";
import { Button, Slider, Textarea } from "@/components/ui/form";
import { splitTeams } from "@/lib/tools/calc2";
import { lines, shuffle } from "@/lib/tools/client";

export default function TeamGenerator() {
  const [t, setT] = useState("Ana\nBayu\nCarlos\nDewi\nEmma\nFarid\nGita\nHugo\nIndah\nJonas"), [k, setK] = useState(2);
  const [teams, setTeams] = useState<string[][]>([]);
  const names = lines(t);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <Textarea label={`Players, one per line (${names.length})`} value={t} onChange={(e) => setT(e.target.value)} rows={10} />
        <Slider label="Number of teams" value={k} onChange={setK} min={2} max={Math.max(2, Math.min(12, names.length))} />
        <Button onClick={() => setTeams(splitTeams(names, k, shuffle))} disabled={names.length < 2} className="w-full">Make teams</Button>
      </div>
      <div className="grid content-start gap-3 sm:grid-cols-2" aria-live="polite">
        {teams.length ? teams.map((tm, i) => (
          <div key={i} className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="font-display font-bold text-emerald-800">Team {i + 1} <span className="text-sm font-normal text-slate-500">({tm.length})</span></p>
            <ul className="mt-2 space-y-1 text-slate-800">{tm.map((n, j) => <li key={j}>{n}</li>)}</ul>
          </div>
        )) : <p className="rounded-xl bg-slate-50 p-6 text-slate-600 sm:col-span-2">Teams appear here.</p>}
      </div>
    </div>
  );
}
