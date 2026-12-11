"use client";
import React, { useState } from "react";
import { Input, Segmented, Stat } from "@/components/ui/form";
import { KM_PER_MILE, fmtDuration, parseDuration } from "@/lib/tools/calc2";
import { fmt } from "@/lib/tools/client";

const RACES = [["5", "5K"], ["10", "10K"], ["21.0975", "Half"], ["42.195", "Marathon"]] as const;

export default function PaceCalculator() {
  const [dist, setDist] = useState("10"), [unit, setUnit] = useState<"km" | "mi">("km"), [time, setTime] = useState("55:00");
  const km = unit === "km" ? +dist : +dist * KM_PER_MILE, sec = parseDuration(time);
  const ok = km > 0 && sec > 0;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Distance" type="number" value={dist} onChange={(e) => setDist(e.target.value)} />
        <Segmented label="Unit" value={unit} onChange={setUnit} options={[["km", "Kilometres"], ["mi", "Miles"]]} />
      </div>
      <Segmented label="Race" value={unit === "km" ? (dist as string) : ""} onChange={(v) => { setUnit("km"); setDist(v); }} options={RACES} />
      <Input label="Finish time" hint="h:mm:ss or mm:ss" value={time} onChange={(e) => setTime(e.target.value)} placeholder="55:00" />
      {ok ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Pace per km" value={fmtDuration(sec / km)} strong />
          <Stat label="Pace per mile" value={fmtDuration((sec / km) * KM_PER_MILE)} />
          <Stat label="Speed" value={`${fmt(km / (sec / 3600), 2)} km/h · ${fmt(km / KM_PER_MILE / (sec / 3600), 2)} mph`} />
        </div>
      ) : <p className="rounded-xl bg-slate-50 p-4 text-slate-600">Enter a distance and a time such as 25:30 or 1:52:00.</p>}
    </div>
  );
}
