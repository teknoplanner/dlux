"use client";
import React, { useState } from "react";
import { Input, Segmented, Slider } from "@/components/ui/form";
import { bedtimes, wakeTimes } from "@/lib/tools/calc3";

const at = (hhmm: string) => { const [h, m] = hhmm.split(":").map(Number); const d = new Date(); d.setHours(h || 0, m || 0, 0, 0); return d; };
const show = (d: Date) => d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

export default function SleepCalculator() {
  const [mode, setMode] = useState<"wake" | "sleep">("wake"), [t, setT] = useState("07:00"), [lat, setLat] = useState(15);
  const now = () => { const d = new Date(); setT(`${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`); };
  const list = mode === "wake" ? bedtimes(at(t), lat) : wakeTimes(at(t), lat);
  return (
    <div className="space-y-5">
      <Segmented label="I want to" value={mode} onChange={setMode} options={[["wake", "Wake up at a set time"], ["sleep", "Go to sleep at a set time"]]} />
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[10rem] flex-1"><Input label={mode === "wake" ? "Wake-up time" : "Bedtime"} type="time" value={t} onChange={(e) => setT(e.target.value)} /></div>
        {mode === "sleep" && <button type="button" onClick={now} className="min-h-[46px] rounded-xl border border-slate-300 px-4 font-semibold hover:bg-slate-50">Now</button>}
      </div>
      <Slider label="Time it takes you to fall asleep" value={lat} onChange={setLat} min={0} max={45} step={5} format={(v) => `${v} min`} />
      <div>
        <p className="mb-2 text-sm font-semibold text-slate-800">{mode === "wake" ? "Go to bed at" : "Set your alarm for"}</p>
        <ol className="grid gap-2 sm:grid-cols-2">
          {list.map(({ cycles, at: d }) => (
            <li key={cycles} className={`rounded-xl border p-4 ${cycles >= 5 ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-white"}`}>
              <p className="font-display text-2xl font-bold text-slate-900">{show(d)}</p>
              <p className="text-sm text-slate-700">{cycles} cycles, {(cycles * 1.5).toString()} hours of sleep{cycles >= 5 ? ", recommended" : ""}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
