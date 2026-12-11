"use client";
import React, { useState } from "react";
import { Input, Segmented, Stat } from "@/components/ui/form";
import { oneRepMax } from "@/lib/tools/calc4";
import { fmt } from "@/lib/tools/client";

const PCTS = [95, 90, 85, 80, 75, 70, 65, 60];
const REPS = [2, 4, 6, 8, 10, 12, 15, 20];

export default function OneRepMax() {
  const [w, setW] = useState("100"), [reps, setReps] = useState("5"), [u, setU] = useState<"kg" | "lb">("kg");
  const r = Math.round(Number(reps) || 0), est = oneRepMax(Number(w) || 0, r), max = Number.isFinite(est.brzycki) ? (est.epley + est.brzycki) / 2 : est.epley;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label="Weight lifted" type="number" suffix={u} value={w} onChange={(e) => setW(e.target.value)} />
        <Input label="Reps done" type="number" value={reps} onChange={(e) => setReps(e.target.value)} />
        <Segmented label="Unit" value={u} onChange={setU} options={[["kg", "kg"], ["lb", "lb"]]} />
      </div>
      {r >= 1 && r <= 30 ? (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Estimated 1RM" value={`${fmt(max, 1)} ${u}`} strong />
            <Stat label="Epley" value={`${fmt(est.epley, 1)} ${u}`} />
            <Stat label="Brzycki" value={`${fmt(est.brzycki, 1)} ${u}`} />
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-center text-sm">
              <thead className="bg-slate-50 text-slate-700"><tr><th className="p-2">% of 1RM</th>{PCTS.map((p) => <th key={p} className="p-2">{p}%</th>)}</tr></thead>
              <tbody><tr className="border-t border-slate-100"><th className="p-2 text-slate-700">Weight</th>{PCTS.map((p) => <td key={p} className="p-2">{fmt((max * p) / 100, 1)}</td>)}</tr>
                <tr className="border-t border-slate-100"><th className="p-2 text-slate-700">About reps</th>{REPS.map((x, i) => <td key={i} className="p-2 text-slate-600">{x}</td>)}</tr></tbody>
            </table>
          </div>
        </>
      ) : <p role="alert" className="text-sm text-rose-700">Enter between 1 and 30 reps. Estimates are most accurate under 10.</p>}
    </div>
  );
}
