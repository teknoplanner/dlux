"use client";
import React, { useState } from "react";
import { Button, Switch, Textarea } from "@/components/ui/form";
import { randInt } from "@/lib/tools/calc";
import { lines } from "@/lib/tools/client";

const COLORS = ["#047857", "#0f172a", "#b45309", "#1d4ed8", "#be123c", "#6d28d9", "#0e7490", "#4d7c0f"];

export default function SpinWheel() {
  const [t, setT] = useState("Pizza\nSushi\nTacos\nBurgers\nRamen\nSalad"), [angle, setAngle] = useState(0), [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null), [remove, setRemove] = useState(false);
  const items = lines(t).slice(0, 60), n = items.length, seg = 360 / Math.max(1, n);
  const spin = () => {
    if (n < 2 || spinning) return;
    const i = randInt(0, n - 1);
    // The pointer is at the top; land the middle of slice i there, plus a few full turns.
    const target = 360 * (5 + randInt(0, 3)) + (360 - (i * seg + seg / 2)) - (angle % 360);
    setWinner(null); setSpinning(true); setAngle((a) => a + target);
    setTimeout(() => { setSpinning(false); setWinner(items[i]); if (remove) setT(items.filter((_, j) => j !== i).join("\n")); }, 4200);
  };
  const r = 150, pt = (deg: number) => [r + r * Math.sin((deg * Math.PI) / 180), r - r * Math.cos((deg * Math.PI) / 180)];
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_18rem]">
      <div className="flex flex-col items-center">
        <div className="relative w-full max-w-[420px]">
          <div className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1 border-x-[14px] border-t-[24px] border-x-transparent border-t-slate-900" aria-hidden />
          <svg viewBox="0 0 300 300" className="w-full drop-shadow-md" role="img" aria-label="Wheel of choices"
            style={{ transform: `rotate(${angle}deg)`, transition: spinning ? "transform 4.2s cubic-bezier(.12,.75,.12,1)" : "none" }}>
            {n === 1 ? <circle cx={r} cy={r} r={r} fill={COLORS[0]} /> : items.map((it, i) => {
              const [x1, y1] = pt(i * seg), [x2, y2] = pt((i + 1) * seg), mid = i * seg + seg / 2;
              return (
                <g key={i}>
                  <path d={`M${r},${r} L${x1},${y1} A${r},${r} 0 ${seg > 180 ? 1 : 0} 1 ${x2},${y2} Z`} fill={COLORS[i % COLORS.length]} stroke="#fff" strokeWidth="1.5" />
                  <text x={r} y={r} transform={`rotate(${mid - 90} ${r} ${r}) translate(${r * 0.92} 0)`} textAnchor="end" dominantBaseline="middle" fill="#fff" fontSize={n > 24 ? 7 : n > 12 ? 9 : 12} fontWeight="700">
                    {it.length > 16 ? it.slice(0, 15) + "…" : it}
                  </text>
                </g>
              );
            })}
            <circle cx={r} cy={r} r="18" fill="#fff" stroke="#0f172a" strokeWidth="3" />
          </svg>
        </div>
        <Button onClick={spin} disabled={n < 2 || spinning} className="mt-5 w-full max-w-[420px]">{spinning ? "Spinning…" : "Spin"}</Button>
        <p className="mt-4 min-h-[2.5rem] text-center font-display text-3xl font-bold text-emerald-800" aria-live="polite">{winner}</p>
      </div>
      <div className="space-y-4">
        <Textarea label={`Choices, one per line (${n})`} value={t} onChange={(e) => setT(e.target.value)} rows={10} />
        <Switch checked={remove} onChange={setRemove}>Remove the winner after each spin</Switch>
      </div>
    </div>
  );
}
