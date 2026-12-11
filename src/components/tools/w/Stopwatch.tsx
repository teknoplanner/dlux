"use client";
import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/form";

const show = (ms: number) => { const cs = Math.floor(ms / 10) % 100, s = Math.floor(ms / 1000), m = Math.floor(s / 60), h = Math.floor(m / 60); return `${h ? `${h}:` : ""}${String(m % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}.${String(cs).padStart(2, "0")}`; };

export default function Stopwatch() {
  const [t, setT] = useState(0), [running, setRunning] = useState(false), [laps, setLaps] = useState<number[]>([]);
  const base = useRef(0), acc = useRef(0);
  useEffect(() => { if (!running) return; let id = 0; const tick = () => { setT(acc.current + performance.now() - base.current); id = requestAnimationFrame(tick); }; id = requestAnimationFrame(tick); return () => cancelAnimationFrame(id); }, [running]);
  const toggle = () => { if (running) { acc.current += performance.now() - base.current; setRunning(false); } else { base.current = performance.now(); setRunning(true); } };
  const lap = () => running && setLaps((l) => [...l, t]);
  const reset = () => { setRunning(false); acc.current = 0; setT(0); setLaps([]); };
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.target as HTMLElement).closest("input,textarea,button,[role=tab]")) return; if (e.code === "Space") { e.preventDefault(); toggle(); } if (e.key.toLowerCase() === "l") lap(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); });
  const splits = laps.map((x, i) => x - (laps[i - 1] || 0));
  const fast = splits.length > 1 ? Math.min(...splits) : -1, slow = splits.length > 1 ? Math.max(...splits) : -1;
  return (
    <div className="space-y-6">
      <output className="block rounded-xl bg-slate-50 p-6 text-center font-mono text-5xl font-bold tabular-nums text-slate-900 sm:text-7xl">{show(t)}</output>
      <div className="grid grid-cols-3 gap-3">
        <Button onClick={toggle} variant={running ? "dark" : "primary"}>{running ? "Pause" : t ? "Resume" : "Start"}</Button>
        <Button variant="secondary" onClick={lap} disabled={!running}>Lap</Button>
        <Button variant="secondary" onClick={reset} disabled={!t}>Reset</Button>
      </div>
      {laps.length > 0 && (
        <ol className="divide-y divide-slate-100 rounded-xl border border-slate-200 text-sm tabular-nums">
          {laps.map((x, i) => i).reverse().map((i) => (
            <li key={i} className={`flex justify-between px-4 py-2.5 ${splits[i] === fast ? "text-emerald-800 font-semibold" : splits[i] === slow ? "text-rose-700 font-semibold" : "text-slate-800"}`}>
              <span>Lap {i + 1}</span><span className="font-mono">{show(splits[i])}</span><span className="font-mono text-slate-500">{show(laps[i])}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
