"use client";
import React, { useState } from "react";
import { Input, Segmented, Select } from "@/components/ui/form";
import { LEN_CM, nice, num, SOLIDS, type Solid } from "@/lib/tools/x4";
import { Answer, Err, Facts, Steps } from "./shared";

const START: Record<Solid, string[]> = { cube: ["4"], box: ["6", "4", "3"], cylinder: ["3", "10"], cone: ["3", "8"], sphere: ["5"], pyramid: ["6", "6", "4"] };

export default function VolumeCalculator() {
  const [k, setK] = useState<Solid>("cylinder"), [all, setAll] = useState(START), [u, setU] = useState("cm");
  const s = SOLIDS[k], d = all[k].map(num), ok = d.every((x) => x > 0 && x <= 1e6), V = s.v(d as number[]), A = s.a(d as number[]), cm3 = V * LEN_CM[u] ** 3;
  const out: [string, string][] = [["Liters", `${nice(cm3 / 1000)} L`], ["US gallons", `${nice(cm3 / 3785.411784)} gal`], ["Cubic meters", `${nice(cm3 / 1e6)} m³`], ["Cubic feet", `${nice(cm3 / 30.48 ** 3)} ft³`], ["Cubic inches", `${nice(cm3 / 2.54 ** 3)} in³`]];
  return (
    <div className="space-y-5">
      <Segmented label="Shape" value={k} onChange={setK} options={(Object.keys(SOLIDS) as Solid[]).map((x) => [x, SOLIDS[x].name] as const)} />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {s.dims.map((l, i) => <Input key={k + l} label={l} type="number" min={0} step="any" suffix={u} value={all[k][i]} onChange={(e) => setAll({ ...all, [k]: all[k].map((x, j) => (j === i ? e.target.value : x)) })} />)}
            <Select label="Unit" value={u} onChange={setU} options={Object.keys(LEN_CM).map((x) => [x, x] as const)} />
          </div>
          <Drawing k={k} />
        </div>
        <div className="space-y-4">
          {ok ? <>
            <Answer label="Volume" sub={`Surface area ${nice(A, 4)} ${u}²`}>{nice(V, 4)} {u}³</Answer>
            <Facts rows={out} />
          </> : <Err>Enter a number above zero in every box (up to 1,000,000).</Err>}
        </div>
      </div>
      {ok && <Steps title="Formulas used" items={[`${s.vf} = ${nice(V, 4)} ${u}³`, `${s.af} = ${nice(A, 4)} ${u}²`, `Here ${s.dims.map((l, i) => `${({ "Base length": "l", "Base width": "w", Side: "s", Length: "l", Width: "w", Height: "h", Radius: "r" })[l]} = ${nice(d[i])}`).join(", ")}.${k === "cylinder" ? " The surface area includes both flat ends." : k === "pyramid" || k === "cone" ? " The surface area includes the base." : ""}`]} />}
    </div>
  );
}

const L = { fill: "#d1fae5", stroke: "#047857", strokeWidth: 2.5, strokeLinejoin: "round" as const }, hid = { fill: "none", stroke: "#047857", strokeWidth: 1.5, strokeDasharray: "5 4" }, dim = { stroke: "#0f172a", strokeWidth: 1.5 };
const T: React.FC<{ x: number; y: number; children: string }> = ({ x, y, children }) => <text x={x} y={y} fontSize={14} fontWeight={700} fill="#0f172a" textAnchor="middle">{children}</text>;
function Drawing({ k }: { k: Solid }) {
  const art: Record<Solid, React.ReactNode> = {
    cube: <><path d="M90 70h90v90H90zM90 70l30-30h90l-30 30zM180 70l30-30v90l-30 30z" {...L} /><path d="M90 160l30-30V40M120 130h90" {...hid} /><T x={135} y={182}>s</T></>,
    box: <><path d="M50 85h140v75H50zM50 85l40-38h140l-40 38zM190 85l40-38v75l-40 38z" {...L} /><path d="M50 160l40-38V47M90 122h140" {...hid} /><T x={120} y={182}>length</T><T x={245} y={156}>width</T><T x={24} y={127}>height</T></>,
    cylinder: <><path d="M80 45v110a60 18 0 0 0 120 0V45" {...L} /><ellipse cx={140} cy={45} rx={60} ry={18} {...L} fill="#ecfdf5" /><path d="M80 155a60 18 0 0 1 120 0" {...hid} /><line x1={140} x2={200} y1={45} y2={45} {...dim} /><T x={168} y={58}>r</T><line x1={222} x2={222} y1={45} y2={155} {...dim} /><T x={238} y={105}>h</T></>,
    cone: <><path d="M140 25L80 155a60 18 0 0 0 120 0z" {...L} /><path d="M80 155a60 18 0 0 1 120 0" {...hid} /><path d="M140 25v130" {...hid} stroke="#0f172a" /><line x1={140} x2={200} y1={155} y2={155} {...dim} /><T x={128} y={110}>h</T><T x={170} y={148}>r</T></>,
    sphere: <><circle cx={140} cy={98} r={74} {...L} /><path d="M66 98a74 20 0 0 0 148 0" fill="none" stroke="#047857" strokeWidth={1.5} /><path d="M66 98a74 20 0 0 1 148 0" {...hid} /><line x1={140} x2={214} y1={98} y2={98} {...dim} /><circle cx={140} cy={98} r={3} /><T x={178} y={91}>r</T></>,
    pyramid: <><path d="M140 22L50 135l70 30 110-30zM140 22l-20 143" {...L} /><path d="M50 135l110-30 70 30M140 22l20 83" {...hid} /><path d="M140 22v113" {...hid} stroke="#0f172a" /><T x={152} y={92}>h</T><T x={72} y={164}>width</T><T x={188} y={168}>length</T></>,
  };
  return <svg viewBox="0 0 280 195" className="mx-auto w-full max-w-[320px]" role="img" aria-label={`${SOLIDS[k].name} with its measurements marked (not to scale)`}>{art[k]}</svg>;
}
