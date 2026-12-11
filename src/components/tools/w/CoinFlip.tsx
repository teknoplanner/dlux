"use client";
import React, { useState } from "react";
import { Button, Segmented } from "@/components/ui/form";
import { randInt } from "@/lib/tools/calc";

export default function CoinFlip() {
  const [n, setN] = useState("1");
  const [last, setLast] = useState<boolean[]>([]);
  const [tally, setTally] = useState({ h: 0, t: 0 });
  const [spin, setSpin] = useState(0);
  const flip = () => {
    const r = Array.from({ length: Number(n) }, () => randInt(0, 1) === 0);
    setLast(r); setSpin((s) => s + 1);
    setTally((t) => ({ h: t.h + r.filter(Boolean).length, t: t.t + r.filter((x) => !x).length }));
  };
  const total = tally.h + tally.t;
  return (
    <div className="space-y-6">
      <Segmented label="Coins" value={n} onChange={setN} options={[["1", "1"], ["2", "2"], ["3", "3"], ["5", "5"], ["10", "10"]]} />
      <div className="flex min-h-[150px] flex-wrap items-center justify-center gap-4 rounded-xl bg-slate-50 p-6" aria-live="polite">
        {last.length === 0 ? <p className="text-slate-600">Press Flip to toss.</p> : last.map((h, i) => (
          <div key={`${spin}-${i}`} className={`coin flex items-center justify-center rounded-full border-4 font-display font-bold shadow-md ${n === "1" ? "h-28 w-28 text-2xl" : "h-16 w-16 text-sm"} ${h ? "border-amber-500 bg-amber-300 text-amber-950" : "border-slate-400 bg-slate-200 text-slate-800"}`}>
            {h ? "Heads" : "Tails"}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:flex">
        <Button onClick={flip}>Flip</Button>
        <Button variant="secondary" onClick={() => { setTally({ h: 0, t: 0 }); setLast([]); }} disabled={!total}>Reset tally</Button>
      </div>
      {total > 0 && (
        <p className="text-sm text-slate-700">
          {total} flips: <b>{tally.h}</b> heads ({Math.round((tally.h / total) * 100)}%), <b>{tally.t}</b> tails ({Math.round((tally.t / total) * 100)}%)
        </p>
      )}
      <style>{`.coin{animation:coin .5s ease-out}@keyframes coin{0%{transform:rotateY(0) scale(.8)}100%{transform:rotateY(720deg) scale(1)}}@media (prefers-reduced-motion:reduce){.coin{animation:none}}`}</style>
    </div>
  );
}
