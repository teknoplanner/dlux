"use client";
import React, { useState } from "react";
import { Input, Slider, Stat } from "@/components/ui/form";
import { ovulation } from "@/lib/tools/calc4";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const f = (d: Date) => d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });

export default function Ovulation() {
  const [lmp, setLmp] = useState(() => { const d = new Date(); d.setDate(d.getDate() - 7); return iso(d); }), [cycle, setCycle] = useState(28);
  const base = lmp ? new Date(lmp + "T00:00") : null;
  const cycles = base ? [0, 1, 2].map((k) => { const s = new Date(base); s.setDate(s.getDate() + k * cycle); return ovulation(s, cycle); }) : [];
  return (
    <div className="space-y-5">
      <Input label="First day of your last period" type="date" value={lmp} onChange={(e) => setLmp(e.target.value)} />
      <Slider label="Average cycle length" value={cycle} onChange={setCycle} min={21} max={40} format={(v) => `${v} days`} />
      {cycles[0] && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Most fertile days" value={`${f(cycles[0].fertileStart)} to ${f(cycles[0].fertileEnd)}`} strong />
            <Stat label="Estimated ovulation" value={f(cycles[0].ovulation)} />
            <Stat label="Next period" value={f(cycles[0].nextPeriod)} />
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-slate-800">Following cycles</p>
            <ul className="space-y-1 text-sm text-slate-700">{cycles.slice(1).map((c, i) => <li key={i}>Fertile {f(c.fertileStart)} to {f(c.fertileEnd)}, ovulation about {f(c.ovulation)}</li>)}</ul>
          </div>
        </>
      )}
      <p className="text-sm text-slate-600">This is an estimate from the calendar method and is not reliable as birth control. Ovulation tests or temperature tracking give a clearer picture.</p>
    </div>
  );
}
