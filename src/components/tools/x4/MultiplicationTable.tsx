"use client";
import React, { useEffect, useRef, useState } from "react";
import { Printer } from "lucide-react";
import { Button, Checkbox, Input, Segmented, Tabs } from "@/components/ui/form";
import { shuffle } from "@/lib/tools/client";
import { focus, printHtml } from "./shared";

type Size = "10" | "12" | "15" | "20";
const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

export default function MultiplicationTable() {
  return <Tabs tabs={[{ value: "t", label: "Table", content: <Chart /> }, { value: "p", label: "Practice", content: <Practice /> }]} />;
}

function Chart() {
  const [size, setSize] = useState<Size>("12"), [pick, setPick] = useState<[number, number]>([7, 8]), [blank, setBlank] = useState(false), n = +size, [r, c] = [Math.min(pick[0], n), Math.min(pick[1], n)];
  const print = () => printHtml(`Multiplication table ${n} x ${n}`, `<h1>Multiplication table ${n} × ${n}</h1><table><tr><th>×</th>${range(n).map((x) => `<th>${x}</th>`).join("")}</tr>${range(n).map((y) => `<tr><th>${y}</th>${range(n).map((x) => `<td>${blank ? "" : x * y}</td>`).join("")}</tr>`).join("")}</table>`,
    `@page{margin:12mm}body{font-family:Arial,sans-serif;text-align:center}h1{font-size:18pt}table{border-collapse:collapse;width:100%;table-layout:fixed}td,th{border:1px solid #444;height:${n > 12 ? 24 : 40}px;font-size:${n > 15 ? 9 : n > 12 ? 11 : 14}pt}th{background:#e5e7eb;print-color-adjust:exact;-webkit-print-color-adjust:exact}`);
  const key = (e: React.KeyboardEvent) => { const d = ({ ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] } as Record<string, number[]>)[e.key]; if (d) { e.preventDefault(); setPick([Math.max(1, Math.min(n, r + d[0])), Math.max(1, Math.min(n, c + d[1]))]); } };
  const cell = n > 12 ? "h-10 min-w-[2.6rem]" : "h-11 min-w-[2.6rem]";
  return (
    <div className="space-y-5">
      <Segmented label="Size" value={size} onChange={setSize} options={[["10", "10 × 10"], ["12", "12 × 12"], ["15", "15 × 15"], ["20", "20 × 20"]]} />
      <p aria-live="polite" className="text-center font-display text-3xl font-bold tabular-nums text-slate-900 sm:text-4xl">{r} × {c} = <span className="text-emerald-800">{r * c}</span></p>
      <div className={`overflow-x-auto rounded-xl border border-slate-300 ${focus}`} tabIndex={0} role="region" aria-label="Multiplication table. Arrow keys move the highlighted cell." onKeyDown={key}>
        <table className="w-full border-collapse text-center text-[15px] tabular-nums">
          <thead><tr><th className={`${cell} sticky left-0 z-10 bg-slate-800 text-white`}>×</th>{range(n).map((x) => <th key={x} scope="col" className={`${cell} ${x === c ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-900"}`}>{x}</th>)}</tr></thead>
          <tbody>{range(n).map((y) => (
            <tr key={y}><th scope="row" className={`${cell} sticky left-0 z-10 ${y === r ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-900"}`}>{y}</th>
              {range(n).map((x) => <td key={x} onClick={() => setPick([y, x])} onMouseEnter={() => setPick([y, x])} className={`${cell} cursor-pointer border border-slate-100 ${y === r && x === c ? "bg-emerald-700 font-bold text-white" : (y === r && x < c) || (x === c && y < r) ? "bg-emerald-100 text-emerald-950" : x === y ? "bg-slate-50 font-semibold text-slate-900" : "text-slate-800"}`}>{x * y}</td>)}</tr>
          ))}</tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3"><Button onClick={print}><Printer className="h-4 w-4" />Print or save as PDF</Button><Checkbox checked={blank} onChange={setBlank}>Print it empty, to fill in by hand</Checkbox></div>
    </div>
  );
}

function Practice() {
  const [on, setOn] = useState<number[]>([6, 7, 8]), [run, setRun] = useState<[number, number][] | null>(null), [i, setI] = useState(0), [v, setV] = useState(""), [miss, setMiss] = useState<[number, number, number][]>([]), [last, setLast] = useState("");
  const input = useRef<HTMLInputElement>(null), running = !!run && i < run.length, cur = running ? run[i] : null;
  useEffect(() => { if (running) input.current?.focus({ preventScroll: true }); }, [i, running]);
  const begin = (qs: [number, number][]) => { setRun(shuffle(qs).slice(0, 20)); setI(0); setMiss([]); setV(""); setLast(""); };
  const start = () => begin(on.flatMap((a) => range(12).map((b): [number, number] => [a, b])));
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); if (!cur || !/^\d{1,4}$/.test(v.trim())) return;
    const [a, b] = cur, ok = +v === a * b; if (!ok) setMiss((m) => [...m, [a, b, +v]]);
    setLast(ok ? `Right: ${a} × ${b} = ${a * b}` : `Not quite: ${a} × ${b} = ${a * b}, not ${+v}`); setV(""); setI(i + 1);
  };
  const bad = last.startsWith("Not");
  return (
    <div className="space-y-5">
      <fieldset disabled={running}><legend className="mb-2 text-sm font-semibold text-slate-800">Tables to practice</legend>
        <div className="flex flex-wrap gap-2">{range(12).map((x) => <button key={x} type="button" aria-pressed={on.includes(x)} onClick={() => setOn(on.includes(x) ? on.filter((y) => y !== x) : [...on, x])} className={`h-11 w-11 rounded-lg text-[15px] font-bold disabled:opacity-60 ${on.includes(x) ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-800 hover:bg-slate-200"} ${focus}`}>{x}</button>)}</div>
      </fieldset>
      {cur && run ? (
        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center sm:p-8">
          <p className="text-sm font-semibold text-emerald-900">Question {i + 1} of {run.length}</p>
          <p className="font-display text-5xl font-bold tabular-nums text-emerald-950" aria-live="polite">{cur[0]} × {cur[1]}</p>
          <div className="mx-auto flex max-w-xs gap-2"><Input ref={input} aria-label={`${cur[0]} times ${cur[1]}`} value={v} inputMode="numeric" autoComplete="off" maxLength={4} onChange={(e) => setV(e.target.value)} className="min-w-0 flex-1 [&_input]:text-center [&_input]:text-xl [&_input]:font-bold" /><Button type="submit">Check</Button></div>
          <p aria-live="polite" className={`min-h-[1.5rem] text-[15px] font-semibold ${bad ? "text-rose-700" : "text-emerald-800"}`}>{last}</p>
        </form>
      ) : <>
        {run && <div aria-live="polite" className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-sm font-semibold text-emerald-900">Your score</p><p className="font-display text-4xl font-bold text-emerald-950">{run.length - miss.length} of {run.length}</p>
          {miss.length > 0 && <><p className="text-sm font-semibold text-emerald-900">To look at again</p><ul className="flex flex-wrap gap-2">{miss.map(([a, b, w], k) => <li key={k} className="rounded-lg bg-white px-3 py-1.5 text-[15px] text-slate-800">{a} × {b} = <strong>{a * b}</strong> <span className="text-slate-600">(you said {w})</span></li>)}</ul></>}
        </div>}
        <div className="flex flex-wrap gap-3"><Button disabled={!on.length} onClick={start}>{run ? "New round" : "Start 20 questions"}</Button>{run && miss.length > 0 && <Button variant="secondary" onClick={() => begin(miss.map(([a, b]) => [a, b]))}>Retry the missed ones</Button>}</div>
        {!on.length && <p className="text-sm text-slate-600">Pick at least one table.</p>}
        {on.length > 0 && on.length < 2 && <p className="text-sm text-slate-600">One table gives a round of 12 questions.</p>}
      </>}
    </div>
  );
}
