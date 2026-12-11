"use client";
import React, { useState } from "react";
import { Select, Segmented, Slider, CopyButton } from "@/components/ui/form";
import { ffSensitivity, type FfInput } from "@/lib/tools/calc";

const LABELS: [keyof ReturnType<typeof ffSensitivity>, string][] = [["general", "General"], ["redDot", "Red Dot"], ["scope2x", "2x Scope"], ["scope4x", "4x Scope"], ["sniper", "Sniper Scope"], ["freeLook", "Free Look"]];

export default function FreeFireSensitivity() {
  const [i, setI] = useState<FfInput>({ ramGb: 6, hz: 90, screenIn: 6.6, style: "balanced", fingers: 3, scaleMax: 100 });
  const up = <K extends keyof FfInput>(k: K) => (v: FfInput[K]) => setI((x) => ({ ...x, [k]: v }));
  const r = ffSensitivity(i);
  const text = LABELS.map(([k, l]) => `${l}: ${r[k]}`).join("\n");
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-5">
        <Select label="RAM" value={i.ramGb} onChange={up("ramGb")} options={[[2, "2 GB"], [3, "3 GB"], [4, "4 GB"], [6, "6 GB"], [8, "8 GB"], [12, "12 GB or more"]]} />
        <Segmented label="Screen refresh rate" value={String(i.hz)} onChange={(v) => up("hz")(Number(v))} options={[["60", "60 Hz"], ["90", "90 Hz"], ["120", "120 Hz+"]]} />
        <Slider label="Screen size" value={i.screenIn} onChange={up("screenIn")} min={5.5} max={8} step={0.1} format={(v) => `${v.toFixed(1)}″`} />
        <Segmented label="Play style" value={i.style} onChange={up("style")} options={[["rush", "Rusher"], ["balanced", "Balanced"], ["sniper", "Sniper"]]} />
        <Segmented label="Fingers" value={String(i.fingers)} onChange={(v) => up("fingers")(Number(v) as 2 | 3 | 4)} options={[["2", "2 thumbs"], ["3", "3 fingers"], ["4", "4 fingers"]]} />
        <Segmented label="Slider maximum in your game" value={String(i.scaleMax)} onChange={(v) => up("scaleMax")(Number(v) as 100 | 200)} options={[["100", "100"], ["200", "200"]]} />
      </div>
      <div>
        <div className="rounded-2xl bg-slate-900 p-5 text-white sm:p-6">
          <p className="text-sm text-slate-300">Starting values</p>
          <dl className="mt-4 space-y-3">
            {LABELS.map(([k, l]) => (
              <div key={k}>
                <div className="flex items-baseline justify-between text-sm"><dt className="text-slate-200">{l}</dt><dd className="font-mono text-2xl font-bold tabular-nums">{r[k]}</dd></div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-700"><div className="h-full rounded-full bg-emerald-400" style={{ width: `${(r[k] / i.scaleMax) * 100}%` }} /></div>
              </div>
            ))}
          </dl>
        </div>
        <CopyButton text={text} label="Copy values" className="mt-3 w-full" />
        <p className="mt-3 text-sm text-slate-600">Test in Training mode and change one value at a time by about 5. If drag shots go over the head, lower General or Red Dot; if you cannot reach the head, raise them.</p>
      </div>
    </div>
  );
}
