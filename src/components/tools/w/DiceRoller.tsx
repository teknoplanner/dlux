"use client";
import React, { useState } from "react";
import { Button, Segmented, Slider } from "@/components/ui/form";
import { randInt } from "@/lib/tools/calc";

const SIDES = ["4", "6", "8", "10", "12", "20", "100"] as const;

export default function DiceRoller() {
  const [sides, setSides] = useState<(typeof SIDES)[number]>("6");
  const [count, setCount] = useState(2), [mod, setMod] = useState(0);
  const [rolls, setRolls] = useState<number[]>([]), [k, setK] = useState(0);
  const roll = () => { setRolls(Array.from({ length: count }, () => randInt(1, Number(sides)))); setK((x) => x + 1); };
  const sum = rolls.reduce((a, b) => a + b, 0) + mod;
  return (
    <div className="space-y-6">
      <Segmented label="Die" value={sides} onChange={setSides} options={SIDES.map((s) => [s, `d${s}`] as const)} />
      <div className="grid gap-6 sm:grid-cols-2">
        <Slider label="Number of dice" value={count} onChange={setCount} min={1} max={12} />
        <Slider label="Modifier" value={mod} onChange={setMod} min={-10} max={10} format={(v) => (v > 0 ? `+${v}` : `${v}`)} />
      </div>
      <Button onClick={roll} className="w-full sm:w-auto">Roll {count}d{sides}{mod ? (mod > 0 ? `+${mod}` : mod) : ""}</Button>
      <div className="rounded-xl bg-slate-50 p-5" aria-live="polite">
        {rolls.length === 0 ? <p className="text-slate-600">Press Roll.</p> : (
          <>
            <div className="flex flex-wrap gap-2">
              {rolls.map((r, i) => <span key={`${k}-${i}`} className="die flex h-12 w-12 items-center justify-center rounded-xl border-2 border-slate-800 bg-white font-display text-xl font-bold text-slate-900">{r}</span>)}
            </div>
            <p className="mt-4 font-display text-3xl font-bold text-emerald-900">Total {sum}</p>
          </>
        )}
      </div>
      <style>{`.die{animation:die .35s ease-out}@keyframes die{0%{transform:rotate(-90deg) scale(.6)}100%{transform:none}}@media (prefers-reduced-motion:reduce){.die{animation:none}}`}</style>
    </div>
  );
}
