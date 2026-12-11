"use client";
import React, { useState } from "react";
import { Input, Tabs, Stat } from "@/components/ui/form";
import { pctOf, whatPct, pctChange, round } from "@/lib/tools/calc";

const fmt = (n: number) => (Number.isFinite(n) ? round(n, 4).toLocaleString(undefined, { maximumFractionDigits: 4 }) : "–");
const num = (s: string) => (s.trim() === "" ? NaN : Number(s));

function Pair({ a, b, la, lb, sa, sb, result, formula }: { a: string; b: string; la: string; lb: string; sa: (v: string) => void; sb: (v: string) => void; result: string; formula: string }) {
  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_1fr_1.2fr] sm:items-end">
      <Input label={la} type="number" value={a} onChange={(e) => sa(e.target.value)} />
      <Input label={lb} type="number" value={b} onChange={(e) => sb(e.target.value)} />
      <Stat label="Answer" value={result} strong />
      <p className="text-sm text-slate-600 sm:col-span-3">{formula}</p>
    </div>
  );
}

export default function PercentageCalculator() {
  const [p1, setP1] = useState("15"), [x1, setX1] = useState("80");
  const [x2, setX2] = useState("12"), [y2, setY2] = useState("80");
  const [f3, setF3] = useState("80"), [t3, setT3] = useState("92");
  const r1 = pctOf(num(p1), num(x1)), r2 = whatPct(num(x2), num(y2)), r3 = pctChange(num(f3), num(t3));
  return (
    <Tabs tabs={[
      { value: "of", label: "X% of Y", content: <Pair la="Percent (%)" lb="Of the number" a={p1} b={x1} sa={setP1} sb={setX1} result={fmt(r1)} formula={`${p1 || "X"} × ${x1 || "Y"} ÷ 100 = ${fmt(r1)}`} /> },
      { value: "what", label: "X is what % of Y", content: <Pair la="Number" lb="Of the total" a={x2} b={y2} sa={setX2} sb={setY2} result={`${fmt(r2)}%`} formula={`${x2 || "X"} ÷ ${y2 || "Y"} × 100 = ${fmt(r2)}%`} /> },
      { value: "change", label: "% change", content: <Pair la="From" lb="To" a={f3} b={t3} sa={setF3} sb={setT3} result={Number.isFinite(r3) ? `${r3 > 0 ? "+" : ""}${fmt(r3)}%` : "–"} formula={Number.isFinite(r3) ? `(${t3} − ${f3}) ÷ ${f3} × 100 = ${fmt(r3)}%, an ${r3 >= 0 ? "increase" : "decrease"}` : "The starting value cannot be 0."} /> },
    ]} />
  );
}
