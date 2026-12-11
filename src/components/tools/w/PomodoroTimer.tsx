"use client";
import React, { useEffect, useRef, useState } from "react";
import { Button, Slider } from "@/components/ui/form";
import { beep } from "@/lib/tools/client";

type Phase = "focus" | "short" | "long";
const NAMES: Record<Phase, string> = { focus: "Focus", short: "Short break", long: "Long break" };

export default function PomodoroTimer() {
  const [len, setLen] = useState<Record<Phase, number>>({ focus: 25, short: 5, long: 15 });
  const [phase, setPhase] = useState<Phase>("focus"), [done, setDone] = useState(0);
  const [left, setLeft] = useState(25 * 60 * 1000), [running, setRunning] = useState(false);
  const end = useRef(0);
  const next = (p: Phase, finished: number) => { setPhase(p); setLeft(len[p] * 60000); setDone(finished); };
  const advance = () => { if (phase === "focus") { const n = done + 1; next(n % 4 === 0 ? "long" : "short", n); } else next("focus", done); };
  useEffect(() => { if (!running) setLeft(len[phase] * 60000); }, [len]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!running) return;
    end.current = Date.now() + left;
    const id = setInterval(() => {
      const l = end.current - Date.now();
      if (l <= 0) { beep(); advance(); setRunning(false); } else setLeft(l);
    }, 250);
    return () => clearInterval(id);
  }, [running, phase]); // eslint-disable-line react-hooks/exhaustive-deps
  const s = Math.ceil(left / 1000), mmss = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  useEffect(() => { document.title = running ? `${mmss} ${NAMES[phase]}` : "Pomodoro Timer"; }, [mmss, running, phase]);
  return (
    <div className="space-y-6">
      <div className={`rounded-2xl p-6 text-center ${phase === "focus" ? "bg-slate-900 text-white" : "bg-emerald-50 text-emerald-950"}`}>
        <p className="font-semibold">{NAMES[phase]} · {done} done today</p>
        <output className="mt-2 block font-mono text-6xl font-bold tabular-nums sm:text-8xl" aria-live="off">{mmss}</output>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Button onClick={() => setRunning((r) => !r)} variant={running ? "dark" : "primary"}>{running ? "Pause" : "Start"}</Button>
        <Button variant="secondary" onClick={() => { setRunning(false); advance(); }}>Skip</Button>
        <Button variant="secondary" onClick={() => { setRunning(false); next("focus", 0); }}>Reset</Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {(Object.keys(NAMES) as Phase[]).map((p) => (
          <Slider key={p} label={NAMES[p]} value={len[p]} onChange={(v) => setLen((l) => ({ ...l, [p]: v }))} min={1} max={p === "focus" ? 90 : 45} format={(v) => `${v} min`} />
        ))}
      </div>
    </div>
  );
}
