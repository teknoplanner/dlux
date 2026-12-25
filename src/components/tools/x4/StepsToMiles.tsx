"use client";
import React, { useState } from "react";
import { Input, Segmented, Select } from "@/components/ui/form";
import { nice, num, PACES, strideCm, walk } from "@/lib/tools/x4";
import { Answer, Err, Facts, Note, Table, td } from "./shared";

export default function StepsToMiles() {
  const [dir, setDir] = useState<"steps" | "miles" | "km">("steps"), [amt, setAmt] = useState({ steps: "10000", miles: "5", km: "8" }), [unit, setUnit] = useState<"us" | "metric">("us"), [by, setBy] = useState<"height" | "stride">("height"), [sex, setSex] = useState<"f" | "m">("f");
  const [ft, setFt] = useState("5"), [inch, setInch] = useState("6"), [cm, setCm] = useState("168"), [st, setSt] = useState({ us: "27.5", metric: "70" }), [lb, setLb] = useState("155"), [kgs, setKgs] = useState("70"), [pace, setPace] = useState("normal");
  const us = unit === "us", h = us ? (num(ft) * 12 + (inch.trim() === "" ? 0 : num(inch))) * 2.54 : num(cm), stride = by === "height" ? strideCm(h, sex) : us ? num(st.us) * 2.54 : num(st.metric), kg = us ? num(lb) * 0.45359237 : num(kgs), a = num(amt[dir]);
  const steps = dir === "steps" ? a : (a * (dir === "km" ? 1 : 1.609344) * 1e5) / stride, p = PACES.find((x) => x[0] === pace)!;
  const err = by === "height" && !(h >= 90 && h <= 250) ? "Enter a height between 3 ft (90 cm) and 8 ft 2 in (250 cm)." : !(stride >= 20 && stride <= 200) ? "Enter a step length between 8 and 78 inches (20 to 200 cm)." : !(a > 0 && steps <= 1e7) ? `Enter ${dir === "steps" ? "a number of steps" : "a distance"} above zero, up to 10 million steps.` : "";
  const kgOk = kg >= 20 && kg <= 350, r = walk(steps, stride, kg, p[2], p[3]), per = Math.round(160934.4 / stride), hm = (m: number) => (m >= 60 ? `${Math.floor(Math.round(m) / 60)} h ${Math.round(m) % 60} min` : `${Math.max(1, Math.round(m))} min`);
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Segmented label="Convert from" value={dir} onChange={setDir} options={[["steps", "Steps"], ["miles", "Miles"], ["km", "Kilometers"]]} />
        <Input label={{ steps: "Steps", miles: "Miles", km: "Kilometers" }[dir]} type="number" min={0} step="any" value={amt[dir]} onChange={(e) => setAmt({ ...amt, [dir]: e.target.value })} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Segmented label="Units" value={unit} onChange={setUnit} options={[["us", "Feet and pounds"], ["metric", "Cm and kg"]]} />
        <Segmented label="Step length" value={by} onChange={setBy} options={[["height", "From my height"], ["stride", "I measured it"]]} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {by === "stride" ? <Input label="Step length" type="number" min={0} step="any" suffix={us ? "in" : "cm"} value={st[unit]} onChange={(e) => setSt({ ...st, [unit]: e.target.value })} />
          : us ? <div><p className="mb-1.5 text-sm font-semibold text-slate-800">Height</p><div className="grid grid-cols-2 gap-2"><Input aria-label="Height, feet" type="number" min={0} suffix="ft" value={ft} onChange={(e) => setFt(e.target.value)} /><Input aria-label="Height, inches" type="number" min={0} suffix="in" value={inch} onChange={(e) => setInch(e.target.value)} /></div></div>
          : <Input label="Height" type="number" min={0} suffix="cm" value={cm} onChange={(e) => setCm(e.target.value)} />}
        <Input label="Weight (for calories)" type="number" min={0} suffix={us ? "lb" : "kg"} value={us ? lb : kgs} onChange={(e) => (us ? setLb : setKgs)(e.target.value)} />
        <Select label="Pace" value={pace} onChange={setPace} options={PACES.map((x) => [x[0] as string, us ? x[1] : x[1].replace(/[\d.]+ mph/, `${nice(x[2] * 1.609344, 1)} km/h`)] as const)} />
      </div>
      {by === "height" && <Segmented label="Step length ratio" value={sex} onChange={setSex} options={[["f", "Women, 41.3% of height"], ["m", "Men, 41.5% of height"]]} />}
      {err ? <Err>{err}</Err> : <>
        <Answer label={dir === "steps" ? `${nice(a)} steps is about` : `${nice(a)} ${dir === "km" ? "km" : a === 1 ? "mile" : "miles"} is about`} sub={dir === "steps" ? `${nice(r.km, 2)} km` : `${nice(r.miles, 2)} miles, ${nice(r.km, 2)} km`}>{dir === "steps" ? `${nice(r.miles, 2)} miles` : `${nice(Math.round(steps))} steps`}</Answer>
        <Facts rows={[["Calories burned, estimate", kgOk ? `about ${nice(Math.round(r.kcal / 5) * 5 || Math.round(r.kcal))} kcal` : "Enter your weight"], ["Walking time at this pace", hm(r.minutes)], ["Your step length", `${nice(stride / 2.54, 1)} in (${nice(stride, 1)} cm)`], ["Your steps per mile", nice(per)], ["Your steps per kilometer", nice(Math.round(1e5 / stride))]]} />
        <Table label="Common step counts" head={["Steps", "Miles", "Km", "Time", "Calories"]}>{[1000, 2000, 3000, 5000, 7500, 10000, 12000, 15000, 20000].map((n) => { const w = walk(n, stride, kg, p[2], p[3]); return <tr key={n}><td className={`${td} font-semibold`}>{nice(n)}</td><td className={td}>{nice(w.miles, 2)}</td><td className={td}>{nice(w.km, 2)}</td><td className={`${td} whitespace-nowrap`}>{hm(w.minutes)}</td><td className={td}>{kgOk ? nice(Math.round(w.kcal)) : "–"}</td></tr>; })}</Table>
      </>}
      <Note>These are estimates. Step length changes with speed, hills and shoes. For your own number, walk 20 steps, measure the distance and divide by 20. Calories include what your body would burn at rest.</Note>
    </div>
  );
}
