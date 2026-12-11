"use client";

import React, { useEffect, useMemo, useState } from "react";
import { generate, SYMBOL, type OpChoice, type Problem } from "@/lib/worksheet";
import { trackEvent } from "@/lib/analytics";

const OPS: [OpChoice, string][] = [
  ["add", "Addition"],
  ["sub", "Subtraction"],
  ["mul", "Multiplication"],
  ["div", "Division"],
  ["mix", "Mixed (all four)"],
];
const RANGES: [number, string][] = [
  [10, "Up to 10 (Kindergarten, Grade 1)"],
  [20, "Up to 20 (Grade 1, 2)"],
  [100, "Up to 100 (Grade 2, 3)"],
  [1000, "Up to 1000 (Grade 3, 4)"],
];
const COUNTS = [20, 30, 40];

const field = "mt-1 block w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600";
const newSeed = () => Math.floor(Math.random() * 1e9);

const Vertical: React.FC<{ p: Problem }> = ({ p }) => (
  <div className="ml-auto w-fit font-mono text-xl leading-tight text-right tabular-nums">
    <div>{p.a}</div>
    <div className="border-b-2 border-slate-900 pb-0.5">
      <span className="mr-2">{SYMBOL[p.op]}</span>
      {p.b}
    </div>
    <div className="h-8 print:h-4" />
  </div>
);

export const WorksheetGenerator: React.FC = () => {
  const [op, setOp] = useState<OpChoice>("add");
  const [max, setMax] = useState(20);
  const [count, setCount] = useState(30);
  const [noRegroup, setNoRegroup] = useState(false);
  const [answerKey, setAnswerKey] = useState(true);
  const [seed, setSeed] = useState<number | null>(null);

  // Read settings from the URL so a shared link rebuilds the same sheet; random seed otherwise.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const o = q.get("op") as OpChoice | null;
    if (o && OPS.some(([k]) => k === o)) setOp(o);
    const m = Number(q.get("max"));
    if (RANGES.some(([k]) => k === m)) setMax(m);
    const c = Number(q.get("n"));
    if (COUNTS.includes(c)) setCount(c);
    if (q.get("nr") === "1") setNoRegroup(true);
    const s = Number(q.get("s"));
    setSeed(Number.isInteger(s) && s > 0 ? s : newSeed());
  }, []);

  useEffect(() => {
    if (seed === null) return;
    const q = new URLSearchParams({ op, max: String(max), n: String(count), s: String(seed) });
    if (noRegroup) q.set("nr", "1");
    window.history.replaceState(null, "", `?${q}`);
  }, [op, max, count, noRegroup, seed]);

  const problems = useMemo(
    () => (seed === null ? [] : generate({ op, max, count, noRegroup }, seed)),
    [op, max, count, noRegroup, seed],
  );
  const regroupApplies = op === "add" || op === "sub" || op === "mix";
  const title = `${OPS.find(([k]) => k === op)?.[1]} practice, numbers up to ${max}`;

  const print = () => {
    trackEvent("worksheet_print", { op, max, count, no_regroup: noRegroup, answer_key: answerKey });
    window.print();
  };

  return (
    <div>
      <form className="no-print rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm grid gap-4 sm:grid-cols-2 lg:grid-cols-4" onSubmit={(e) => e.preventDefault()}>
        <label className="text-sm font-semibold text-slate-800">
          Operation
          <select className={field} value={op} onChange={(e) => setOp(e.target.value as OpChoice)}>
            {OPS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold text-slate-800">
          Number range
          <select className={field} value={max} onChange={(e) => setMax(Number(e.target.value))}>
            {RANGES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold text-slate-800">
          Problems
          <select className={field} value={count} onChange={(e) => setCount(Number(e.target.value))}>
            {COUNTS.map((c) => <option key={c} value={c}>{c} problems</option>)}
          </select>
        </label>
        <fieldset className="text-sm text-slate-800 flex flex-col justify-end gap-1">
          <legend className="sr-only">Options</legend>
          <label className={`flex items-center gap-2 min-h-[32px] ${regroupApplies ? "" : "opacity-50"}`}>
            <input type="checkbox" className="h-4 w-4 accent-emerald-700" checked={noRegroup} disabled={!regroupApplies} onChange={(e) => setNoRegroup(e.target.checked)} />
            No carrying or borrowing
          </label>
          <label className="flex items-center gap-2 min-h-[32px]">
            <input type="checkbox" className="h-4 w-4 accent-emerald-700" checked={answerKey} onChange={(e) => setAnswerKey(e.target.checked)} />
            Add answer key page
          </label>
        </fieldset>
        <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap gap-3 pt-1">
          <button type="button" onClick={print} className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold shadow-md shadow-emerald-900/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">
            Print or save as PDF
          </button>
          <button type="button" onClick={() => setSeed(newSeed())} className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-xl border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900">
            New problems
          </button>
          <p className="self-center text-xs text-slate-600">The page link keeps these settings, so you can bookmark or share this exact sheet.</p>
        </div>
      </form>

      <div className="mt-8 ws-sheet rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm" aria-label="Worksheet preview">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-300 pb-4">
          <div>
            <p className="font-display text-xl font-bold text-slate-900">{title}</p>
            <p className="text-xs text-slate-500">dluckyx.cloud/en/tools/math-worksheet-generator</p>
          </div>
          <p className="text-sm text-slate-700">Name ____________ &nbsp; Date ________ &nbsp; Score ___/{count}</p>
        </div>
        <ol className="mt-6 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 print:grid-cols-5 gap-x-6 gap-y-6 print:gap-y-2">
          {problems.map((p, i) => (
            <li key={i} className="flex gap-2 break-inside-avoid">
              <span className="text-xs font-bold text-slate-500 w-5 shrink-0">{i + 1}.</span>
              <div className="flex-1"><Vertical p={p} /></div>
            </li>
          ))}
        </ol>
      </div>

      {answerKey && (
        <div className="mt-6 ws-sheet ws-break rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm" aria-label="Answer key">
          <p className="font-display text-lg font-bold text-slate-900">Answer key</p>
          <ol className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-1 text-sm font-mono tabular-nums text-slate-800">
            {problems.map((p, i) => (
              <li key={i}>{i + 1}. {p.a} {SYMBOL[p.op]} {p.b} = <b>{p.answer}</b></li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
};
