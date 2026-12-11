"use client";
import React, { useState } from "react";
import { Input } from "@/components/ui/form";
import { hrZones } from "@/lib/tools/calc4";

const NAMES: [string, string, string][] = [["Zone 1", "Very light", "bg-slate-200"], ["Zone 2", "Light, fat burning", "bg-emerald-200"], ["Zone 3", "Moderate, aerobic", "bg-emerald-400"], ["Zone 4", "Hard, threshold", "bg-amber-400"], ["Zone 5", "Maximum", "bg-rose-500"]];

export default function HeartRateZones() {
  const [age, setAge] = useState("35"), [rest, setRest] = useState("62"), [maxIn, setMaxIn] = useState("");
  const a = Number(age) || 0, r = Number(rest) || 0, z = hrZones(Number(maxIn) ? 220 - Number(maxIn) : a, r);
  const ok = z.max > r && r >= 30;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label="Age" type="number" value={age} onChange={(e) => setAge(e.target.value)} />
        <Input label="Resting heart rate" hint="on waking" type="number" suffix="bpm" value={rest} onChange={(e) => setRest(e.target.value)} />
        <Input label="Max heart rate" hint="optional, if tested" type="number" suffix="bpm" value={maxIn} onChange={(e) => setMaxIn(e.target.value)} />
      </div>
      {ok ? (
        <ol className="space-y-2">
          {z.zones.map(([lo, hi], i) => (
            <li key={i} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
              <span className={`h-10 w-2 rounded-full ${NAMES[i][2]}`} aria-hidden />
              <div className="flex-1"><p className="font-semibold text-slate-900">{NAMES[i][0]}: {NAMES[i][1]}</p><p className="text-sm text-slate-600">{50 + i * 10}% to {60 + i * 10}% of heart rate reserve</p></div>
              <p className="font-display text-xl font-bold text-slate-900">{lo} to {hi}</p>
            </li>
          ))}
        </ol>
      ) : <p role="alert" className="text-sm text-rose-700">Check your age and resting heart rate.</p>}
      <p className="text-sm text-slate-600">Max heart rate {z.max} bpm. The 220 minus age estimate can be off by 10 bpm or more; a tested maximum is better.</p>
    </div>
  );
}
