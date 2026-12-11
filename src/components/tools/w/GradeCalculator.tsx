"use client";
import React, { useState } from "react";
import { Button, Input, Stat } from "@/components/ui/form";
import { weightedAverage } from "@/lib/tools/calc2";
import { fmt } from "@/lib/tools/client";

type Row = { name: string; score: string; weight: string };
const letter = (p: number) => (p >= 90 ? "A" : p >= 80 ? "B" : p >= 70 ? "C" : p >= 60 ? "D" : "F");

export default function GradeCalculator() {
  const [rows, setRows] = useState<Row[]>([{ name: "Homework", score: "92", weight: "20" }, { name: "Quizzes", score: "85", weight: "20" }, { name: "Midterm", score: "78", weight: "30" }]);
  const set = (i: number, k: keyof Row, v: string) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const r = weightedAverage(rows.map((x) => ({ score: x.score === "" ? NaN : +x.score, weight: +x.weight || 0 })));
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[minmax(0,1fr)_4.75rem_4.75rem_2.75rem] gap-2 text-sm font-semibold text-slate-800 sm:grid-cols-[minmax(0,1fr)_7rem_7rem_2.75rem]" aria-hidden>
        <span>Assignment</span><span>Score %</span><span>Weight %</span><span />
      </div>
      {rows.map((x, i) => (
        <div key={i} className="grid grid-cols-[minmax(0,1fr)_4.75rem_4.75rem_2.75rem] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_7rem_7rem_2.75rem]">
          <Input aria-label={`Row ${i + 1} name`} placeholder="Name" value={x.name} onChange={(e) => set(i, "name", e.target.value)} />
          <Input aria-label={`Row ${i + 1} score percent`} type="number" value={x.score} onChange={(e) => set(i, "score", e.target.value)} />
          <Input aria-label={`Row ${i + 1} weight percent`} type="number" value={x.weight} onChange={(e) => set(i, "weight", e.target.value)} />
          <Button variant="secondary" aria-label={`Remove row ${i + 1}`} onClick={() => setRows((r) => r.filter((_, j) => j !== i))} disabled={rows.length < 2} className="px-0">×</Button>
        </div>
      ))}
      <Button variant="secondary" onClick={() => setRows((r) => [...r, { name: "", score: "", weight: "" }])}>Add row</Button>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Weighted grade" value={Number.isFinite(r.avg) ? `${fmt(r.avg)}%` : "–"} strong />
        <Stat label="Letter (90/80/70/60 scale)" value={Number.isFinite(r.avg) ? letter(r.avg) : "–"} />
        <Stat label="Weight entered" value={`${fmt(r.weight)}%`} />
      </div>
      {r.weight !== 100 && r.weight > 0 && <p className="text-sm text-slate-600">Weights add up to {fmt(r.weight)}%, so this is your grade on the work graded so far.</p>}
    </div>
  );
}
