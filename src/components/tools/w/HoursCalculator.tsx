"use client";
import React, { useState } from "react";
import { Button, Input, Stat } from "@/components/ui/form";
import { shiftMinutes } from "@/lib/tools/calc2";
import { fmt, money } from "@/lib/tools/client";

type Row = { start: string; end: string; brk: string };
const hm = (m: number) => `${Math.floor(m / 60)}h ${String(Math.round(m % 60)).padStart(2, "0")}m`;

export default function HoursCalculator() {
  const [rows, setRows] = useState<Row[]>(["Mon", "Tue", "Wed", "Thu", "Fri"].map(() => ({ start: "09:00", end: "17:30", brk: "30" })));
  const [rate, setRate] = useState("");
  const set = (i: number, k: keyof Row, v: string) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const mins = rows.map((r) => shiftMinutes(r.start, r.end, +r.brk || 0));
  const total = mins.reduce((s, m) => s + (Number.isFinite(m) ? m : 0), 0);
  return (
    <div className="time-compact space-y-4">
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_3.5rem_4.25rem] gap-2 text-sm font-semibold text-slate-800" aria-hidden>
        <span>Start</span><span>End</span><span>Break</span><span className="text-right">Hours</span>
      </div>
      {rows.map((r, i) => (
        <div key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_3.5rem_4.25rem] items-center gap-2">
          <Input aria-label={`Day ${i + 1} start`} type="time" value={r.start} onChange={(e) => set(i, "start", e.target.value)} />
          <Input aria-label={`Day ${i + 1} end`} type="time" value={r.end} onChange={(e) => set(i, "end", e.target.value)} />
          <Input aria-label={`Day ${i + 1} break minutes`} type="number" value={r.brk} onChange={(e) => set(i, "brk", e.target.value)} />
          <span className="flex min-h-[46px] items-center justify-end font-mono text-sm tabular-nums text-slate-800">{Number.isFinite(mins[i]) ? hm(mins[i]) : "–"}</span>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setRows((r) => [...r, { start: "09:00", end: "17:00", brk: "0" }])}>Add day</Button>
        <Button variant="secondary" onClick={() => setRows((r) => r.slice(0, -1))} disabled={rows.length < 2}>Remove last</Button>
      </div>
      <Input label="Hourly rate" hint="optional" type="number" value={rate} onChange={(e) => setRate(e.target.value)} className="max-w-xs" />
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Total time" value={hm(total)} strong />
        <Stat label="Decimal hours" value={fmt(total / 60)} />
        <Stat label="Pay" value={rate ? money((total / 60) * +rate) : "–"} />
      </div>
      <p className="text-sm text-slate-600">An end time earlier than the start counts as a night shift that ends the next day. Break is in minutes.</p>
    </div>
  );
}
