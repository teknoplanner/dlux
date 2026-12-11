"use client";
import React, { useState } from "react";
import { Input, Select, Stat } from "@/components/ui/form";
import { electricityCost } from "@/lib/tools/calc4";
import { fmt, money } from "@/lib/tools/client";

const DEVICES: [string, string][] = [["", "Custom"], ["1500", "Space heater (1500 W)"], ["1000", "Air conditioner, small (1000 W)"], ["150", "Fridge, average running (150 W)"], ["450", "Gaming PC under load (450 W)"], ["100", "TV, 55-inch LED (100 W)"], ["2000", "Electric kettle (2000 W)"], ["10", "LED bulb (10 W)"], ["20", "Phone charger (20 W)"]];

export default function ElectricityCost() {
  const [preset, setPreset] = useState(""), [w, setW] = useState("1000"), [h, setH] = useState("8"), [p, setP] = useState("0.17");
  const r = electricityCost(Number(w) || 0, Math.min(24, Number(h) || 0), Number(p) || 0);
  return (
    <div className="space-y-5">
      <Select label="Device" value={preset} onChange={(v) => { setPreset(v); if (v) setW(v); }} options={DEVICES} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label="Power" type="number" suffix="W" value={w} onChange={(e) => { setW(e.target.value); setPreset(""); }} />
        <Input label="Use per day" type="number" suffix="h" value={h} onChange={(e) => setH(e.target.value)} />
        <Input label="Price per kWh" hint="from your bill" type="number" step="0.01" value={p} onChange={(e) => setP(e.target.value)} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Per month" value={money(r.month)} strong />
        <Stat label="Per day" value={money(r.day)} />
        <Stat label="Per year" value={money(r.year)} />
        <Stat label="Energy per day" value={`${fmt(r.kwhDay, 2)} kWh`} />
      </div>
    </div>
  );
}
