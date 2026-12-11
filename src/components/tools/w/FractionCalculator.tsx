"use client";
import React, { useState } from "react";
import { Input, Segmented, Stat } from "@/components/ui/form";
import { fracOp, mixed } from "@/lib/tools/calc2";
import { fmt } from "@/lib/tools/client";

const F: React.FC<{ n: string; d: string; setN: (v: string) => void; setD: (v: string) => void; label: string }> = ({ n, d, setN, setD, label }) => (
  <fieldset className="w-28">
    <legend className="mb-1.5 text-sm font-semibold text-slate-800">{label}</legend>
    <Input aria-label={`${label} numerator`} type="number" value={n} onChange={(e) => setN(e.target.value)} className="text-center" />
    <div className="my-1.5 h-0.5 bg-slate-800" />
    <Input aria-label={`${label} denominator`} type="number" value={d} onChange={(e) => setD(e.target.value)} />
  </fieldset>
);

export default function FractionCalculator() {
  const [a, setA] = useState("1"), [b, setB] = useState("2"), [c, setC] = useState("1"), [d, setD] = useState("3");
  const [op, setOp] = useState<"+" | "-" | "×" | "÷">("+");
  const r = fracOp([Math.trunc(+a), Math.trunc(+b)], op, [Math.trunc(+c), Math.trunc(+d)]);
  const m = r && mixed(r);
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-5">
        <F label="First" n={a} d={b} setN={setA} setD={setB} />
        <Segmented label="Operation" value={op} onChange={setOp} options={[["+", "+"], ["-", "−"], ["×", "×"], ["÷", "÷"]]} />
        <F label="Second" n={c} d={d} setN={setC} setD={setD} />
      </div>
      {r ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Result (simplified)" value={r[1] === 1 ? String(r[0]) : `${r[0]}/${r[1]}`} strong />
          <Stat label="Mixed number" value={m && m.whole && m.rem ? `${m.whole} ${m.rem}/${m.d}` : r[1] === 1 ? String(r[0]) : "Not needed"} />
          <Stat label="Decimal" value={fmt(r[0] / r[1], 6)} />
        </div>
      ) : <p className="rounded-xl bg-slate-50 p-4 text-slate-600">Use whole numbers, and no zero in a denominator or as a divisor.</p>}
    </div>
  );
}
