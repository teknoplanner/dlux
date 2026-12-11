"use client";
import React, { useEffect, useRef, useState } from "react";
import { Button, Segmented } from "@/components/ui/form";

export default function ClickSpeedTest() {
  const [secs, setSecs] = useState<"1" | "5" | "10" | "30">("5"), [clicks, setClicks] = useState(0), [left, setLeft] = useState(0);
  const [state, setState] = useState<"idle" | "run" | "done">("idle"), [best, setBest] = useState(0);
  const end = useRef(0), count = useRef(0);
  useEffect(() => { setBest(Number(localStorage.getItem(`cps-best-${secs}`)) || 0); }, [secs]);
  useEffect(() => {
    if (state !== "run") return;
    const id = setInterval(() => {
      const l = end.current - performance.now();
      if (l <= 0) {
        setLeft(0); setState("done");
        const cps = count.current / +secs;
        if (cps > best) { setBest(cps); localStorage.setItem(`cps-best-${secs}`, String(cps)); }
      } else setLeft(l);
    }, 50);
    return () => clearInterval(id);
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  const hit = () => {
    if (state === "done") return;
    if (state === "idle") { end.current = performance.now() + +secs * 1000; count.current = 0; setState("run"); }
    count.current++; setClicks(count.current);
  };
  const cps = state === "done" ? clicks / +secs : state === "run" ? clicks / Math.max(0.1, +secs - left / 1000) : 0;
  return (
    <div className="space-y-5">
      <Segmented label="Test length" value={secs} onChange={(v) => { setSecs(v); setState("idle"); setClicks(0); }} options={[["1", "1 s"], ["5", "5 s"], ["10", "10 s"], ["30", "30 s"]]} />
      <button type="button" onMouseDown={hit} onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); hit(); } }}
        className="flex h-64 w-full touch-manipulation select-none flex-col items-center justify-center rounded-2xl bg-slate-900 text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-emerald-500 active:bg-slate-800">
        <span className="font-mono text-6xl font-bold tabular-nums">{state === "idle" ? "Click" : clicks}</span>
        <span className="mt-2 text-slate-300">{state === "idle" ? "The timer starts on your first click" : state === "run" ? `${(left / 1000).toFixed(1)} s left` : "Time is up"}</span>
      </button>
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl bg-emerald-50 p-4"><p className="text-xs font-semibold text-slate-600">Clicks per second</p><p className="font-mono text-3xl font-bold tabular-nums text-emerald-900">{cps.toFixed(2)}</p></div>
        <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold text-slate-600">Your best ({secs} s)</p><p className="font-mono text-3xl font-bold tabular-nums text-slate-900">{best.toFixed(2)}</p></div>
        <Button className="h-full" variant="secondary" onClick={() => { setState("idle"); setClicks(0); }}>Try again</Button>
      </div>
    </div>
  );
}
