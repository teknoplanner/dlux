"use client";
import React, { useState } from "react";
import { Input, Segmented, Stat } from "@/components/ui/form";
import { bmi, bmiClass, round } from "@/lib/tools/calc";

const BANDS = [[18.5, "bg-sky-400"], [25, "bg-emerald-500"], [30, "bg-amber-400"], [40, "bg-rose-500"]] as const;

export default function BmiCalculator() {
  const [unit, setUnit] = useState<"metric" | "imperial">("metric");
  const [cm, setCm] = useState("170"), [kg, setKg] = useState("65");
  const [ft, setFt] = useState("5"), [inch, setIn] = useState("7"), [lb, setLb] = useState("143");
  const m = unit === "metric" ? Number(cm) / 100 : (Number(ft) * 12 + Number(inch)) * 0.0254;
  const w = unit === "metric" ? Number(kg) : Number(lb) * 0.45359237;
  const b = m > 0.5 && w > 0 ? bmi(w, m) : NaN;
  const lo = 18.5 * m * m, hi = 24.9 * m * m;
  const range = unit === "metric" ? `${round(lo, 1)} to ${round(hi, 1)} kg` : `${round(lo / 0.45359237, 0)} to ${round(hi / 0.45359237, 0)} lb`;
  const pos = Number.isFinite(b) ? Math.min(100, Math.max(0, ((b - 12) / (40 - 12)) * 100)) : 0;
  return (
    <div className="space-y-5">
      <Segmented value={unit} onChange={setUnit} options={[["metric", "Metric (cm, kg)"], ["imperial", "Imperial (ft, lb)"]]} />
      {unit === "metric" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Height" type="number" suffix="cm" value={cm} onChange={(e) => setCm(e.target.value)} />
          <Input label="Weight" type="number" suffix="kg" value={kg} onChange={(e) => setKg(e.target.value)} />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <Input label="Height" type="number" suffix="ft" value={ft} onChange={(e) => setFt(e.target.value)} />
          <Input label="&nbsp;" type="number" suffix="in" value={inch} onChange={(e) => setIn(e.target.value)} aria-label="Inches" />
          <Input label="Weight" type="number" suffix="lb" value={lb} onChange={(e) => setLb(e.target.value)} />
        </div>
      )}
      {Number.isFinite(b) ? (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Your BMI" value={round(b, 1)} strong />
            <Stat label="Category (WHO)" value={bmiClass(b)} />
            <Stat label="Healthy weight for your height" value={range} />
          </div>
          <div aria-hidden="true">
            <div className="relative flex h-3 overflow-hidden rounded-full">
              {BANDS.map(([, c], i) => <div key={i} className={`${c} h-full`} style={{ width: `${[23.2, 23.2, 17.9, 35.7][i]}%` }} />)}
            </div>
            <div className="relative h-4"><div className="absolute -top-1 h-5 w-1 -translate-x-1/2 rounded bg-slate-900" style={{ left: `${pos}%` }} /></div>
            <div className="flex justify-between text-xs text-slate-500"><span>12</span><span>18.5</span><span>25</span><span>30</span><span>40</span></div>
          </div>
        </>
      ) : (
        <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">Enter your height and weight to see your BMI.</p>
      )}
    </div>
  );
}
