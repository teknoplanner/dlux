"use client";
import React, { useEffect, useRef, useState } from "react";
import { RotateCw } from "lucide-react";
import { Button, Stat } from "@/components/ui/form";
import { refreshStats } from "@/lib/tools/x5";
import { Note } from "./shared";

export default function RefreshRateTest() {
  const [st, setSt] = useState<ReturnType<typeof refreshStats>>(null), [run, setRun] = useState(0), [secs, setSecs] = useState(0), [hidden, setHidden] = useState(false), raf = useRef(0);
  useEffect(() => {
    let times: number[] = [], last = 0, start = 0; setSt(null); setSecs(0);
    const tick = (t: number) => {
      if (document.hidden) times = []; else times.push(t);
      start ||= t;
      if (times.length > 1200) times.shift();
      if (t - last > 250) { last = t; const s = refreshStats(times); if (s) setSt(s); setSecs((t - start) / 1000); }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    const vis = () => { times = []; setHidden(document.hidden); }; document.addEventListener("visibilitychange", vis); // a hidden tab gets no frames, so start over
    return () => { cancelAnimationFrame(raf.current); document.removeEventListener("visibilitychange", vis); };
  }, [run]);
  const gaps = st?.gaps.slice(-120) ?? [], top = st ? Math.max(st.ms * 2.2, 10) : 40, y = (ms: number) => 118 - Math.min(1, ms / top) * 108;
  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-slate-900 p-6 text-center text-white">
        <p className="text-sm font-semibold text-slate-300">{hidden ? "Paused while the tab is hidden" : secs < 3 ? "Measuring…" : "Your screen refreshes at"}</p>
        <p className="mt-1 font-display text-6xl font-bold tabular-nums sm:text-7xl">{st ? st.near ?? Math.round(st.hz) : "…"}<span className="ml-2 text-2xl font-semibold text-slate-300">Hz</span></p>
        <p className="mt-2 text-sm tabular-nums text-slate-300">{st ? `Measured ${st.hz.toFixed(2)} Hz, one frame every ${st.ms.toFixed(2)} ms` : "Keep this tab in front"}</p>
      </div>
      <p className="sr-only" aria-live="polite">{secs >= 3 && st ? `About ${st.near ?? Math.round(st.hz)} hertz` : ""}</p>
      <div className="grid gap-3 sm:grid-cols-3"><Stat label="Frame time" value={st ? `${st.ms.toFixed(2)} ms` : "…"} /><Stat label="Timing variation" value={st ? `± ${st.jitter.toFixed(2)} ms` : "…"} /><Stat label="Missed frames" value={st ? st.missed : "…"} /></div>
      <figure>
        <figcaption className="mb-2 flex justify-between gap-2 text-sm font-semibold text-slate-800">Time of the last 120 frames{st && <span className="font-normal text-slate-600">dashed line: {st.ms.toFixed(1)} ms</span>}</figcaption>
        <svg viewBox="0 0 600 118" preserveAspectRatio="none" className="h-36 w-full rounded-xl border border-slate-200 bg-slate-50" role="img" aria-label={st ? `Bars of frame time, average ${st.ms.toFixed(2)} milliseconds` : "Waiting for frames"}>
          {gaps.map((g, i) => <rect key={i} x={i * 5 + 0.7} y={y(g)} width={3.6} height={118 - y(g)} fill={g > st!.ms * 1.5 ? "#b91c1c" : "#059669"} />)}
          {st && <line x1={0} x2={600} y1={y(st.ms)} y2={y(st.ms)} stroke="#0f172a" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />}
        </svg>
        <div className="mt-1 flex justify-between text-xs text-slate-600" aria-hidden><span>Older</span><span>Now</span></div>
        <p className="mt-2 text-xs text-slate-600">Even green bars mean smooth motion. A tall red bar is a frame that came late.</p>
      </figure>
      <Button variant="secondary" onClick={() => setRun((r) => r + 1)}><RotateCw className="h-4 w-4" />Measure again</Button>
      <Note>This measures how often the browser can draw, which follows your screen. Battery saver, a second monitor or a browser setting can hold it below what the screen can do.</Note>
    </div>
  );
}
