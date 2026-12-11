"use client";
import React, { useEffect, useRef, useState } from "react";
import { Button, Segmented } from "@/components/ui/form";

type T = { x: number; y: number; t: number };

export default function AimTrainer() {
  const [size, setSize] = useState<"40" | "28" | "18">("28"), [run, setRun] = useState(false), [left, setLeft] = useState(30);
  const [t, setT] = useState<T | null>(null), [hits, setHits] = useState(0), [miss, setMiss] = useState(0), [rt, setRt] = useState<number[]>([]);
  const area = useRef<HTMLDivElement>(null);
  const best = useRef<number>(0);
  const spawn = () => setT({ x: 5 + Math.random() * 90, y: 8 + Math.random() * 84, t: performance.now() });
  useEffect(() => { best.current = Number(localStorage.getItem("aim-best-" + size) || 0); }, [size]);
  useEffect(() => {
    if (!run) return;
    const id = setInterval(() => setLeft((v) => { if (v <= 1) { setRun(false); setT(null); return 0; } return v - 1; }), 1000);
    return () => clearInterval(id);
  }, [run]);
  useEffect(() => {
    if (!run && left === 0 && hits > best.current) { best.current = hits; localStorage.setItem("aim-best-" + size, String(hits)); }
  }, [run, left, hits, size]);
  const start = () => { setHits(0); setMiss(0); setRt([]); setLeft(30); setRun(true); spawn(); };
  const avg = rt.length ? Math.round(rt.reduce((a, b) => a + b, 0) / rt.length) : 0, acc = hits + miss ? Math.round((hits / (hits + miss)) * 100) : 0;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[14rem] flex-1"><Segmented label="Target size" value={size} onChange={setSize} options={[["40", "Large"], ["28", "Medium"], ["18", "Small"]]} /></div>
        <Button onClick={start} disabled={run}>{left === 0 ? "Play again" : run ? "Running…" : "Start 30 s"}</Button>
      </div>
      <div ref={area} onPointerDown={() => run && setMiss((m) => m + 1)}
        className="relative h-80 select-none overflow-hidden rounded-2xl bg-slate-900 sm:h-[26rem]" style={{ cursor: "crosshair" }}>
        {t && (
          <button type="button" aria-label="Target" onPointerDown={(e) => { e.stopPropagation(); setHits((h) => h + 1); setRt((r) => [...r, performance.now() - t.t]); spawn(); }}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white bg-rose-600" style={{ left: `${t.x}%`, top: `${t.y}%`, width: +size, height: +size }} />
        )}
        {!run && <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-lg font-semibold text-white">{left === 0 ? `Time! ${hits} hits` : "Press Start, then click the targets as fast as you can."}</p>}
        <p className="absolute left-3 top-2 font-mono text-sm text-slate-300">{left}s</p>
      </div>
      <p className="text-slate-700">Hits <strong>{hits}</strong> · Accuracy <strong>{acc}%</strong> · Average time to hit <strong>{avg ? `${avg} ms` : "–"}</strong> · Best (this size) <strong>{best.current || "–"}</strong></p>
    </div>
  );
}
