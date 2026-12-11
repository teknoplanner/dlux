"use client";
import React, { useState } from "react";
import { Segmented } from "@/components/ui/form";
import { evaluate } from "@/lib/tools/calc3";
import { fmt } from "@/lib/tools/client";

const KEYS = [
  ["sin(", "cos(", "tan(", "(", ")"], ["asin(", "acos(", "atan(", "^", "!"], ["ln(", "log(", "√(", "π", "e"],
  ["7", "8", "9", "÷", "C"], ["4", "5", "6", "×", "⌫"], ["1", "2", "3", "−", "%"], ["0", ".", "Ans", "+", "="],
];

export default function ScientificCalculator() {
  const [x, setX] = useState(""), [ans, setAns] = useState(0), [mode, setMode] = useState<"deg" | "rad">("deg"), [hist, setHist] = useState<[string, number][]>([]);
  const live = x ? evaluate(x.replace(/Ans/g, `(${ans})`), mode === "deg") : NaN;
  const run = () => { if (!Number.isFinite(live)) return; setHist((h) => [[x, live] as [string, number], ...h].slice(0, 6)); setAns(live); setX(String(+live.toPrecision(12))); };
  const press = (k: string) => k === "C" ? setX("") : k === "⌫" ? setX((v) => v.slice(0, -1)) : k === "=" ? run() : setX((v) => v + k);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_16rem]">
      <div className="space-y-3">
        <div className="rounded-2xl bg-slate-900 p-4 text-right text-white">
          <input aria-label="Expression" value={x} onChange={(e) => setX(e.target.value)} onKeyDown={(e) => e.key === "Enter" && run()} inputMode="none"
            className="w-full bg-transparent text-right font-mono text-xl text-slate-200 outline-none focus-visible:ring-2 focus-visible:ring-emerald-400" placeholder="0" />
          <p className="mt-1 min-h-[2.5rem] font-display text-3xl font-bold" aria-live="polite">{x ? (Number.isFinite(live) ? fmt(live, 10) : "…") : ""}</p>
        </div>
        <Segmented label="Angles" value={mode} onChange={setMode} options={[["deg", "Degrees"], ["rad", "Radians"]]} />
        <div className="grid grid-cols-5 gap-1.5">
          {KEYS.flat().map((k) => (
            <button key={k} type="button" onClick={() => press(k)}
              className={`min-h-[48px] rounded-xl text-base font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600 ${k === "=" ? "bg-emerald-700 text-white hover:bg-emerald-800" : /^[0-9.]$/.test(k) ? "bg-white text-slate-900 ring-1 ring-slate-200 hover:bg-slate-50" : "bg-slate-100 text-slate-800 hover:bg-slate-200"}`}>
              {k.length > 1 ? k.replace("(", "") : k}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold text-slate-800">History</p>
        {hist.length ? (
          <ul className="space-y-1.5 text-sm">
            {hist.map(([e, v], i) => (
              <li key={i}><button type="button" onClick={() => setX(e)} className="min-h-[44px] w-full rounded-lg px-2 text-left hover:bg-slate-100"><span className="text-slate-600">{e} =</span> <strong>{fmt(v, 10)}</strong></button></li>
            ))}
          </ul>
        ) : <p className="text-sm text-slate-600">Results appear here. Tap one to reuse it.</p>}
      </div>
    </div>
  );
}
