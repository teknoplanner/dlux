"use client";
import React, { useState } from "react";
import { Input, Segmented, Select, Slider } from "@/components/ui/form";
import { nice, num, radiusFrom, sector } from "@/lib/tools/x4";
import { Answer, Err, Facts, H, Steps } from "./shared";

const KIND = { r: "Radius", d: "Diameter", c: "Circumference", a: "Area" } as const;
type Kind = keyof typeof KIND;

export default function CircleCalculator() {
  const [kind, setKind] = useState<Kind>("r"), [s, setS] = useState("5"), [u, setU] = useState("cm"), [deg, setDeg] = useState(90);
  const v = num(s), ok = v > 0 && v <= 1e12, r = radiusFrom(kind, v), g = sector(r, deg), n = (x: number, sq = false) => `${nice(x, 4)} ${u}${sq ? "²" : ""}`;
  const c = 2 * Math.PI * r, a = Math.PI * r * r, rr = nice(r, 4);
  const from = { r: `Start from the radius: r = ${rr}`, d: `r = d ÷ 2 = ${nice(v)} ÷ 2 = ${rr}`, c: `r = C ÷ 2π = ${nice(v)} ÷ 6.2832 = ${rr}`, a: `r = √(A ÷ π) = √(${nice(v)} ÷ 3.1416) = ${rr}` }[kind];
  const t = ((deg - 90) * Math.PI) / 180, R = 92, ex = 130 + R * Math.cos(t), ey = 120 + R * Math.sin(t);
  return (
    <div className="space-y-5">
      <Segmented label="I know the" value={kind} onChange={setKind} options={Object.entries(KIND) as [Kind, string][]} />
      <div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-3">
        <Input label={KIND[kind]} type="number" min={0} step="any" value={s} onChange={(e) => setS(e.target.value)} suffix={kind === "a" ? `${u}²` : u} />
        <Select label="Unit" value={u} onChange={setU} options={["mm", "cm", "m", "km", "in", "ft", "yd", "mi"].map((x) => [x, x] as const)} />
      </div>
      {!ok ? <Err>Enter a number above zero.</Err> : <>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="space-y-4">
            {kind === "a" ? <Answer label="Circumference" sub={`Radius ${n(r)}`}>{n(c)}</Answer> : <Answer label="Area" sub={kind === "c" ? `Radius ${n(r)}` : `Circumference ${n(c)}`}>{n(a, true)}</Answer>}
            <Facts rows={[["Radius", n(r)], ["Diameter", n(2 * r)], ["Circumference", n(c)], ["Area", n(a, true)]]} />
          </div>
          <Steps items={[from, `d = 2r = 2 × ${rr} = ${nice(2 * r, 4)}`, `C = 2πr = 2 × 3.1416 × ${rr} = ${nice(c, 4)}`, `A = πr² = 3.1416 × ${rr}² = ${nice(a, 4)}`]} />
        </div>
        <div className="grid items-center gap-5 border-t border-slate-200 pt-5 md:grid-cols-2">
          <svg viewBox="0 0 260 240" className="mx-auto w-full max-w-[320px]" role="img" aria-label={`Circle with a ${deg} degree sector shaded`}>
            <circle cx={130} cy={120} r={R} fill="#f8fafc" stroke="#94a3b8" strokeWidth={2} />
            {deg < 360 ? <path d={`M130 120 L130 ${120 - R} A${R} ${R} 0 ${deg > 180 ? 1 : 0} 1 ${ex} ${ey} Z`} fill="#d1fae5" stroke="#047857" strokeWidth={2.5} strokeLinejoin="round" /> : <circle cx={130} cy={120} r={R} fill="#d1fae5" stroke="#047857" strokeWidth={2.5} />}
            {deg < 360 && <line x1={130} y1={120 - R} x2={ex} y2={ey} stroke="#0f172a" strokeWidth={1.5} strokeDasharray="5 4" />}
            <circle cx={130} cy={120} r={3} fill="#0f172a" /><text x={122} y={78} textAnchor="end" fontSize={14} fontWeight={700} fill="#0f172a">r</text>
          </svg>
          <div className="space-y-4">
            <H>Sector and arc</H>
            <Slider label="Central angle" value={deg} onChange={setDeg} min={1} max={360} format={(x) => `${x}°`} />
            <Facts rows={[["Arc length", n(g.arc)], ["Sector area", n(g.area, true)], ["Chord (dashed)", n(deg === 360 ? 0 : g.chord)], ["Segment area", n(g.segment, true)], ["Share of the circle", `${nice((deg / 360) * 100, 2)}%`]]} />
          </div>
        </div>
      </>}
    </div>
  );
}
