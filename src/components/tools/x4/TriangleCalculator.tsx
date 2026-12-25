"use client";
import React, { useState } from "react";
import { Input, Select } from "@/components/ui/form";
import { nice, num, triArea, triangle, TRI_IN, type Tri, type TriMode } from "@/lib/tools/x4";
import { Answer, Err, Facts, H, Note } from "./shared";

const START: Record<TriMode, Partial<Record<keyof Tri, string>>> = { SSS: { a: "3", b: "4", c: "5" }, SAS: { a: "7", C: "50", b: "9" }, ASA: { A: "40", c: "10", B: "60" }, AAS: { A: "40", B: "60", a: "8" }, SSA: { a: "6", b: "8", A: "40" } };
const deg = (x: number) => `${nice(x, 2)}°`;

export default function TriangleCalculator() {
  const [mode, setMode] = useState<TriMode>("SSA"), [all, setAll] = useState(START), v = all[mode];
  const r = triangle(mode, Object.fromEntries(TRI_IN[mode].map((k) => [k, num(v[k] ?? "")])));
  return (
    <div className="space-y-5">
      <Select label="What do you know?" value={mode} onChange={setMode} options={[["SSS", "Three sides (SSS)"], ["SAS", "Two sides and the angle between them (SAS)"], ["ASA", "Two angles and the side between them (ASA)"], ["AAS", "Two angles and another side (AAS)"], ["SSA", "Two sides and an angle not between them (SSA)"]]} />
      <div className="grid grid-cols-3 gap-3">
        {TRI_IN[mode].map((k) => <Input key={k} label={k < "a" ? `Angle ${k}` : `Side ${k}`} type="number" suffix={k < "a" ? "°" : undefined} min={0} step="any" value={v[k] ?? ""} onChange={(e) => setAll({ ...all, [mode]: { ...v, [k]: e.target.value } })} />)}
      </div>
      <Note>Side a is opposite angle A, side b opposite B, side c opposite C. Use any length unit, the same for every side.</Note>
      {typeof r === "string" ? <Err>{r}</Err> : <>
        {r.length > 1 && <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-950">These values fit <strong>two different triangles</strong>, the ambiguous SSA case. Both are shown.</p>}
        <div className={`grid grid-cols-1 gap-6 ${r.length > 1 ? "lg:grid-cols-2" : ""}`}>{r.map((t, i) => <Solution key={i} t={t} title={r.length > 1 ? `Triangle ${i + 1}` : ""} wide={r.length < 2} />)}</div>
      </>}
    </div>
  );
}

function Solution({ t, title, wide }: { t: Tri; title: string; wide: boolean }) {
  const area = triArea(t), p = t.a + t.b + t.c, big = Math.max(t.A, t.B, t.C), eqs = (x: number, y: number) => Math.abs(x - y) < 1e-6 * x;
  const same = [eqs(t.a, t.b), eqs(t.b, t.c), eqs(t.a, t.c)].filter(Boolean).length;
  const type = `${same > 1 ? "Equilateral" : same ? "Isosceles" : "Scalene"}, ${same > 1 ? "acute" : Math.abs(big - 90) < 1e-6 ? "right-angled" : big > 90 ? "obtuse" : "acute"}`;
  return (
    <section className="space-y-4">
      {title && <H>{title}</H>}
      <div className={wide ? "grid grid-cols-1 gap-4 md:grid-cols-2" : "space-y-4"}>
        <Drawing t={t} />
        <div className="space-y-4">
          <Answer label="Area" sub={`Perimeter ${nice(p, 4)}. ${type}.`}>{nice(area, 4)}</Answer>
          <Facts rows={[["Sides a, b, c", [t.a, t.b, t.c].map((x) => nice(x, 4)).join(", ")], ["Angles A, B, C", [t.A, t.B, t.C].map(deg).join(", ")], ["Heights on a, b, c", [t.a, t.b, t.c].map((x) => nice((2 * area) / x, 4)).join(", ")], ["Inscribed circle radius", nice((2 * area) / p, 4)], ["Circumscribed circle radius", nice((t.a * t.b * t.c) / (4 * area), 4)]]} />
        </div>
      </div>
    </section>
  );
}

// Drawn to scale: A bottom left, B bottom right, C above.
function Drawing({ t }: { t: Tri }) {
  const R = Math.PI / 180, raw: [number, number][] = [[0, 0], [t.c, 0], [t.b * Math.cos(t.A * R), -t.b * Math.sin(t.A * R)]];
  const xs = raw.map((p) => p[0]), ys = raw.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), W = Math.max(...xs) - x0, Hh = -y0, k = Math.min(230 / W, 170 / Hh);
  const P = raw.map(([x, y]): [number, number] => [(x - x0) * k + (320 - W * k) / 2, (y - y0) * k + (240 - Hh * k) / 2]), cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cy = (P[0][1] + P[1][1] + P[2][1]) / 3;
  const push = ([x, y]: [number, number], d: number): [number, number] => { const l = Math.hypot(x - cx, y - cy) || 1; return [x + ((x - cx) / l) * d, y + ((y - cy) / l) * d]; };
  // side labels sit off the middle of each side, on the outer side of its line
  const side = (i: number, j: number): [number, number] => { const m = [(P[i][0] + P[j][0]) / 2, (P[i][1] + P[j][1]) / 2], dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1], l = Math.hypot(dx, dy) || 1, s = (cx - m[0]) * -dy + (cy - m[1]) * dx > 0 ? -1 : 1; return [m[0] + ((s * -dy) / l) * 13, m[1] + ((s * dx) / l) * 13]; };
  return (
    <svg viewBox="0 0 320 240" className="mx-auto w-full max-w-[420px] rounded-xl border border-slate-200 bg-slate-50" role="img" aria-label={`Triangle drawn to scale with sides ${nice(t.a, 3)}, ${nice(t.b, 3)} and ${nice(t.c, 3)}`}>
      <polygon points={P.map((p) => p.join()).join(" ")} fill="#d1fae5" stroke="#047857" strokeWidth={2.5} strokeLinejoin="round" />
      <g textAnchor="middle" dominantBaseline="middle" stroke="#f8fafc" strokeWidth={4} paintOrder="stroke" fontSize={13} fontWeight={700}>
        {([["a", 1, 2], ["b", 0, 2], ["c", 0, 1]] as const).map(([k, i, j]) => { const [x, y] = side(i, j); return <text key={k} x={x} y={y} fill="#065f46">{k}</text>; })}
        {(["A", "B", "C"] as const).map((k, i) => { const [x, y] = push(P[i], 17); return <text key={k} x={x} y={y} fill="#0f172a">{k}</text>; })}
      </g>
    </svg>
  );
}
