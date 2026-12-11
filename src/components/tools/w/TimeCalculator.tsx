"use client";
import React, { useState } from "react";
import { Button, Stat } from "@/components/ui/form";
import { hms, sumTimes } from "@/lib/tools/calc4";
import { fmt } from "@/lib/tools/client";

type Row = { sign: 1 | -1; h: string; m: string; s: string };
const blank = (sign: 1 | -1 = 1): Row => ({ sign, h: "", m: "", s: "" });
const num = "min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-2 text-center text-[15px] focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/15";

export default function TimeCalculator() {
  const [rows, setRows] = useState<Row[]>([{ sign: 1, h: "1", m: "45", s: "" }, { sign: 1, h: "2", m: "30", s: "" }]);
  const set = (i: number, k: keyof Row, v: string | number) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const total = sumTimes(rows.map((r) => ({ sign: r.sign, h: +r.h || 0, m: +r.m || 0, s: +r.s || 0 }))), t = hms(total);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[3rem_1fr_1fr_1fr_2.75rem] gap-2 text-sm font-semibold text-slate-800" aria-hidden><span /><span className="text-center">Hours</span><span className="text-center">Minutes</span><span className="text-center">Seconds</span><span /></div>
      {rows.map((r, i) => (
        <div key={i} className="grid grid-cols-[3rem_1fr_1fr_1fr_2.75rem] items-center gap-2">
          <button type="button" aria-label={r.sign > 0 ? "Add (tap to subtract)" : "Subtract (tap to add)"} onClick={() => set(i, "sign", -r.sign)} disabled={i === 0}
            className="min-h-[46px] rounded-xl bg-slate-100 text-lg font-bold text-slate-800 hover:bg-slate-200 disabled:opacity-60">{r.sign > 0 ? "+" : "−"}</button>
          {(["h", "m", "s"] as const).map((k) => <input key={k} aria-label={`Row ${i + 1} ${k === "h" ? "hours" : k === "m" ? "minutes" : "seconds"}`} type="number" min={0} inputMode="numeric" value={r[k]} onChange={(e) => set(i, k, e.target.value)} className={num} />)}
          <Button variant="secondary" className="px-0" aria-label={`Remove row ${i + 1}`} onClick={() => setRows((x) => x.filter((_, j) => j !== i))} disabled={rows.length < 2}>×</Button>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setRows((r) => [...r, blank(1)])}>Add time</Button>
        <Button variant="secondary" onClick={() => setRows((r) => [...r, blank(-1)])}>Subtract time</Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Total" value={`${t.neg ? "−" : ""}${t.h}h ${t.m}m ${t.s}s`} strong />
        <Stat label="In hours" value={fmt(total / 3600, 4)} />
        <Stat label="In minutes" value={fmt(total / 60, 2)} />
      </div>
    </div>
  );
}
