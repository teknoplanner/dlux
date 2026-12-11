"use client";
import React, { useState } from "react";
import { Input, Switch, Button, CopyButton } from "@/components/ui/form";
import { randInt } from "@/lib/tools/calc";

export default function RandomNumber() {
  const [min, setMin] = useState("1"), [max, setMax] = useState("100"), [count, setCount] = useState("1");
  const [unique, setUnique] = useState(true), [sorted, setSorted] = useState(false);
  const [out, setOut] = useState<number[]>([]), [err, setErr] = useState("");
  const go = () => {
    const lo = Math.ceil(Number(min)), hi = Math.floor(Number(max)), n = Math.floor(Number(count));
    if (![lo, hi, n].every(Number.isFinite) || lo > hi) return setErr("The lowest number must be smaller than the highest.");
    if (Math.abs(lo) > 1e9 || Math.abs(hi) > 1e9) return setErr("Keep both numbers between −1,000,000,000 and 1,000,000,000.");
    if (n < 1 || n > 10000) return setErr("Pick between 1 and 10,000 numbers.");
    if (unique && n > hi - lo + 1) return setErr(`There are only ${hi - lo + 1} different numbers in that range. Widen it or allow repeats.`);
    setErr("");
    const seen = new Set<number>(), r: number[] = [];
    while (r.length < n) { const x = randInt(lo, hi); if (unique && seen.has(x)) continue; seen.add(x); r.push(x); }
    setOut(sorted ? r.sort((a, b) => a - b) : r);
  };
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Input label="Lowest" type="number" value={min} onChange={(e) => setMin(e.target.value)} />
        <Input label="Highest" type="number" value={max} onChange={(e) => setMax(e.target.value)} />
        <Input label="How many" type="number" value={count} onChange={(e) => setCount(e.target.value)} className="col-span-2 sm:col-span-1" />
      </div>
      <div className="flex flex-col gap-1 sm:flex-row sm:gap-8">
        <Switch checked={unique} onChange={setUnique}>No repeats</Switch>
        <Switch checked={sorted} onChange={setSorted}>Sort results</Switch>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:flex">
        <Button onClick={go}>Generate</Button>
        <CopyButton text={out.join(", ")} />
      </div>
      {err && <p role="alert" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{err}</p>}
      {out.length > 0 && !err && (
        out.length === 1
          ? <output className="block rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center font-display text-6xl font-bold tabular-nums text-emerald-900">{out[0]}</output>
          : <output className="flex max-h-72 flex-wrap gap-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono tabular-nums">{out.map((x, i) => <span key={i} className="rounded-lg bg-white px-2.5 py-1 shadow-sm">{x}</span>)}</output>
      )}
    </div>
  );
}
