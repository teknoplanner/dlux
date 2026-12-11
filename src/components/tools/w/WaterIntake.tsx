"use client";
import React, { useState } from "react";
import { Input, Segmented, Slider, Stat, Switch } from "@/components/ui/form";
import { waterIntakeMl } from "@/lib/tools/calc3";
import { fmt } from "@/lib/tools/client";

export default function WaterIntake() {
  const [w, setW] = useState("70"), [unit, setUnit] = useState<"kg" | "lb">("kg"), [ex, setEx] = useState(30), [hot, setHot] = useState(false);
  const kg = (Number(w) || 0) * (unit === "lb" ? 0.4536 : 1), ml = waterIntakeMl(kg, ex, hot);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Body weight" type="number" suffix={unit} value={w} onChange={(e) => setW(e.target.value)} />
        <Segmented label="Units" value={unit} onChange={setUnit} options={[["kg", "kg"], ["lb", "lb"]]} />
      </div>
      <Slider label="Exercise per day" value={ex} onChange={setEx} min={0} max={180} step={15} format={(v) => `${v} min`} />
      <Switch checked={hot} onChange={setHot}>Hot or humid weather</Switch>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Per day" value={`${fmt(ml / 1000, 1)} litres`} strong />
        <Stat label="In US cups (240 ml)" value={fmt(ml / 240, 0)} />
        <Stat label="In fluid ounces" value={fmt(ml / 29.57, 0)} />
      </div>
      <p className="text-sm text-slate-600">This counts all drinks and the water in food. Kidney or heart conditions can change what is safe, so follow your doctor’s advice if you have one.</p>
    </div>
  );
}
