"use client";
import React, { useState } from "react";
import { Textarea, Stat } from "@/components/ui/form";
import { parseNumbers, stats } from "@/lib/tools/calc2";
import { fmt } from "@/lib/tools/client";

export default function AverageCalculator() {
  const [t, setT] = useState("72, 85, 90, 66, 85, 78");
  const s = stats(parseNumbers(t));
  return (
    <div className="space-y-5">
      <Textarea label="Numbers" hint="separate with commas, spaces or new lines" value={t} onChange={(e) => setT(e.target.value)} rows={5} />
      {s ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Mean (average)" value={fmt(s.mean, 4)} strong />
          <Stat label="Median" value={fmt(s.median, 4)} />
          <Stat label="Mode" value={s.mode.length ? s.mode.map((m) => fmt(m, 4)).join(", ") : "None"} />
          <Stat label="Count" value={s.n} />
          <Stat label="Sum" value={fmt(s.sum, 4)} />
          <Stat label="Range" value={`${fmt(s.range, 4)} (${fmt(s.min, 4)} to ${fmt(s.max, 4)})`} />
        </div>
      ) : <p className="rounded-xl bg-slate-50 p-4 text-slate-600">Type at least one number.</p>}
    </div>
  );
}
