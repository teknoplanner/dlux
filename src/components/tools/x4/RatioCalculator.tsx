"use client";
import React, { useState } from "react";
import { Button, Input, Tabs } from "@/components/ui/form";
import { group, nice, num, parseQ, qnum, qstr, simplifyRatio, solveProportion, type Q } from "@/lib/tools/x4";
import { Answer, Err, Note, Steps } from "./shared";

const parts = (s: string) => s.split(/[:,]|\s+to\s+/i).map((x) => parseQ(x));
const COLORS = ["#047857", "#b45309", "#334155", "#0e7490", "#be123c", "#4d7c0f"];

export default function RatioCalculator() {
  return <Tabs tabs={[{ value: "s", label: "Simplify", content: <Simplify /> }, { value: "x", label: "Find x", content: <Solve /> }, { value: "p", label: "Split an amount", content: <Split /> }]} />;
}

function Simplify() {
  const [s, setS] = useState("24 : 36"), p = parts(s), r = p.every(Boolean) ? simplifyRatio(p as Q[]) : null;
  const sum = r?.reduce((a, b) => a + b, 0n) ?? 0n;
  return (
    <div className="space-y-5">
      <Input label="Ratio" hint="Two or more parts, such as 2:3:5" value={s} maxLength={120} autoComplete="off" onChange={(e) => setS(e.target.value)} />
      {!r ? <Err>Type a ratio such as 24:36, 0.5:2 or 1/2:1/3. Not every part can be zero.</Err> : <>
        <Answer label="Simplest form" sub={r.length === 2 && r[1] && r[0] ? `As a fraction ${r[0]}/${r[1]}, as a decimal ${nice(Number(r[0]) / Number(r[1]))}, or ${nice(Number(r[0]) / Number(r[1]))} : 1 and 1 : ${nice(Number(r[1]) / Number(r[0]))}` : undefined}>{r.map((x) => group(x)).join(" : ")}</Answer>
        <Bar v={r.map(Number)} text={(i) => `${nice((Number(r[i]) / Number(sum)) * 100, 1)}%`} />
        <Note>Each part as a share of the whole, where the whole is {group(sum)} parts. To get this ratio, clear any decimals or fractions, then divide every part by their greatest common factor.</Note>
      </>}
    </div>
  );
}

function Solve() {
  const [v, setV] = useState(["3", "4", "9", ""]), qs = v.map((s) => (s.trim() === "" ? null : parseQ(s) ?? undefined));
  const bad = qs.includes(undefined), gaps = qs.filter((x) => x === null).length, r = !bad && gaps === 1 ? solveProportion(qs as (Q | null)[]) : null;
  const cell = (i: number) => <Input aria-label={["First number", "Second number", "Third number", "Fourth number"][i]} placeholder="x" value={v[i]} autoComplete="off" onChange={(e) => setV(v.map((o, k) => (k === i ? e.target.value : o)))} className="min-w-0 flex-1 [&_input]:text-center [&_input]:font-semibold" />;
  const names = v.map((s, i) => (r?.at === i ? "x" : s.trim()));
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 text-xl font-bold text-slate-700">{cell(0)}:{cell(1)}={cell(2)}:{cell(3)}</div>
      <Note>Fill in three boxes and leave the unknown one empty.</Note>
      {bad ? <Err>One of the boxes does not hold a number.</Err> : gaps !== 1 ? <Err>{gaps ? "Fill in three of the four boxes." : "Empty the box you want to find."}</Err> : !r ? <Err>There is no answer: the value you divide by is zero.</Err> : <>
        <Answer label="x" sub={r.x[1] !== 1n ? `Exactly ${qstr(r.x)}` : undefined}>{nice(qnum(r.x))}</Answer>
        <Steps items={[`Write the proportion: ${names[0]} : ${names[1]} = ${names[2]} : ${names[3]}`, `Cross multiply: ${names[0]} × ${names[3]} = ${names[1]} × ${names[2]}`, `Divide to leave x alone: x = ${r.work} = ${qstr(r.x)}`]} />
      </>}
    </div>
  );
}

function Split() {
  const [amt, setAmt] = useState("600"), [s, setS] = useState("3 : 2 : 1"), p = parts(s), a = num(amt), r = p.length > 1 && p.every((x) => x && x[0] >= 0n) ? (p as Q[]).map(qnum) : null;
  const sum = r?.reduce((x, y) => x + y, 0) ?? 0, ok = r && sum > 0 && a > 0 && a <= 1e12;
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Amount to split" type="number" min={0} step="any" value={amt} onChange={(e) => setAmt(e.target.value)} />
        <Input label="In the ratio" value={s} maxLength={120} autoComplete="off" onChange={(e) => setS(e.target.value)} />
      </div>
      {!ok ? <Err>Enter an amount above zero and a ratio such as 3:2:1.</Err> : <>
        <Answer label={`Split of ${nice(a)}`} sub={`One part is ${nice(a)} ÷ ${nice(sum)} = ${nice(a / sum, 4)}`}>{r.map((x) => nice((a * x) / sum, 2)).join(" : ")}</Answer>
        <Bar v={r} text={(i) => nice((a * r[i]) / sum, 2)} />
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 px-4 text-[15px]">{r.map((x, i) => <li key={i} className="flex justify-between gap-4 py-2.5"><span className="text-slate-600">Share {i + 1}: {nice(x)} {x === 1 ? "part" : "parts"}</span><strong className="tabular-nums text-slate-900">{nice((a * x) / sum, 2)}</strong></li>)}</ul>
        <Button variant="secondary" onClick={() => setS(p.map((x) => qstr(x!)).reverse().join(" : "))}>Reverse the order</Button>
      </>}
    </div>
  );
}

const Bar: React.FC<{ v: number[]; text: (i: number) => string }> = ({ v, text }) => {
  const sum = v.reduce((a, b) => a + b, 0);
  return <div className="flex h-12 gap-0.5 overflow-hidden rounded-xl" role="img" aria-label={v.map((_, i) => text(i)).join(", ")}>{v.map((x, i) => x > 0 && <div key={i} className="flex min-w-[3px] items-center justify-center overflow-hidden whitespace-nowrap text-sm font-bold text-white" style={{ width: `${(x / sum) * 100}%`, background: COLORS[i % 6] }}>{x / sum > 0.14 && text(i)}</div>)}</div>;
};
