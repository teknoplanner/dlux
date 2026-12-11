"use client";
import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/form";

type S = "idle" | "wait" | "go" | "early" | "result";

export default function ReactionTime() {
  const [s, setS] = useState<S>("idle"), [times, setTimes] = useState<number[]>([]), [last, setLast] = useState(0);
  const t0 = useRef(0), timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);
  const start = () => { setS("wait"); timer.current = setTimeout(() => { t0.current = performance.now(); setS("go"); }, 1500 + Math.random() * 3000); };
  const press = () => {
    if (s === "idle" || s === "result" || s === "early") return start();
    if (s === "wait") { clearTimeout(timer.current); return setS("early"); }
    const ms = Math.round(performance.now() - t0.current); setLast(ms); setTimes((t) => [...t, ms].slice(-5)); setS("result");
  };
  const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;
  const look: Record<S, [string, string, string]> = {
    idle: ["bg-slate-900", "Click to start", "Wait for green, then click as fast as you can."],
    wait: ["bg-rose-700", "Wait for green…", "Clicking now counts as too early."],
    go: ["bg-emerald-600", "Click!", ""],
    early: ["bg-amber-500 text-slate-950", "Too early", "Click to try again."],
    result: ["bg-slate-900", `${last} ms`, "Click to go again."],
  };
  return (
    <div className="space-y-5">
      <button type="button" onMouseDown={press} onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); press(); } }}
        className={`flex h-72 w-full touch-manipulation select-none flex-col items-center justify-center rounded-2xl text-white transition-colors focus-visible:outline focus-visible:outline-4 focus-visible:outline-slate-400 ${look[s][0]}`}>
        <span className="font-display text-5xl font-bold">{look[s][1]}</span>
        <span className="mt-2 opacity-90">{look[s][2]}</span>
      </button>
      <div className="flex flex-wrap items-center gap-3">
        <p className="flex-1 text-slate-700">Last five: {times.length ? times.join(", ") + " ms" : "none yet"} · <strong>Average {avg ? `${avg} ms` : "–"}</strong></p>
        <Button variant="secondary" onClick={() => { setTimes([]); setS("idle"); }} disabled={!times.length}>Reset</Button>
      </div>
    </div>
  );
}
