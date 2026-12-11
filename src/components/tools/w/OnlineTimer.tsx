"use client";
import React, { useEffect, useRef, useState } from "react";
import { Button, Input } from "@/components/ui/form";

const pad = (n: number) => String(n).padStart(2, "0");
const show = (ms: number) => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600); return `${h ? `${h}:` : ""}${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`; };

function beep() {
  try {
    const ctx = new AudioContext();
    [0, 0.35, 0.7].forEach((t) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.3, ctx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.3);
      o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.3);
    });
  } catch { /* audio blocked: the visual alert still shows */ }
}

export default function OnlineTimer() {
  const [h, setH] = useState("0"), [m, setM] = useState("5"), [s, setS] = useState("0");
  const [left, setLeft] = useState(5 * 60000), [running, setRunning] = useState(false), [done, setDone] = useState(false);
  const end = useRef(0);
  const total = ((Number(h) || 0) * 3600 + (Number(m) || 0) * 60 + (Number(s) || 0)) * 1000;
  useEffect(() => { if (!running) return; const id = setInterval(() => {
    const l = end.current - Date.now(); // derive from the wall clock so background tabs do not drift
    if (l <= 0) { setLeft(0); setRunning(false); setDone(true); beep(); } else setLeft(l);
  }, 200); return () => clearInterval(id); }, [running]);
  useEffect(() => { setLeft(total); setDone(false); }, [total]); // inputs are locked while running, so this only fires on edits
  const start = () => { const base = left > 0 && left < total ? left : total; if (!base) return; end.current = Date.now() + base; setDone(false); setRunning(true); };
  const preset = (min: number) => { setRunning(false); setDone(false); setH("0"); setM(String(min)); setS("0"); };
  return (
    <div className="space-y-6">
      <output className={`block rounded-xl p-6 text-center font-display text-6xl font-bold tabular-nums sm:text-8xl ${done ? "bg-rose-50 text-rose-700" : "bg-slate-50 text-slate-900"}`} aria-live="polite">{done ? "Time’s up" : show(left)}</output>
      <div className="flex flex-wrap gap-2">{[1, 3, 5, 10, 15, 25, 30, 60].map((p) => <Button key={p} variant="secondary" className="min-w-[64px] flex-1 sm:flex-none" onClick={() => preset(p)}>{p} min</Button>)}</div>
      <div className="grid grid-cols-3 gap-3">
        <Input label="Hours" type="number" min={0} max={99} value={h} onChange={(e) => setH(e.target.value)} disabled={running} />
        <Input label="Minutes" type="number" min={0} max={59} value={m} onChange={(e) => setM(e.target.value)} disabled={running} />
        <Input label="Seconds" type="number" min={0} max={59} value={s} onChange={(e) => setS(e.target.value)} disabled={running} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:flex">
        {running ? <Button variant="dark" onClick={() => setRunning(false)}>Pause</Button> : <Button onClick={start} disabled={!total}>Start</Button>}
        <Button variant="secondary" onClick={() => { setRunning(false); setDone(false); setLeft(total); }}>Reset</Button>
      </div>
    </div>
  );
}
