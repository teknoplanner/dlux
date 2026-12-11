"use client";
import React, { useState } from "react";
import { Input, Select, Tabs } from "@/components/ui/form";
import { UNITS, convertUnit } from "@/lib/tools/calc";

const GROUPS = ["Length", "Weight", "Temperature", "Volume", "Area", "Speed", "Data"] as const;
const unitsOf = (g: string) => (g === "Temperature" ? ["Celsius", "Fahrenheit", "Kelvin"] : Object.keys(UNITS[g]));
const fmt = (n: number) => (Number.isFinite(n) ? (Math.abs(n) >= 1e9 || (Math.abs(n) < 1e-4 && n !== 0) ? n.toExponential(4) : Number(n.toPrecision(8)).toLocaleString(undefined, { maximumFractionDigits: 8 })) : "–");

function Group({ g }: { g: string }) {
  const list = unitsOf(g);
  const [v, setV] = useState("1");
  const [from, setFrom] = useState(list[g === "Temperature" ? 0 : Math.min(2, list.length - 1)]);
  const x = Number(v);
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Value" type="number" value={v} onChange={(e) => setV(e.target.value)} />
        <Select label="From" value={from} onChange={setFrom} options={list.map((u) => [u, u] as const)} />
      </div>
      <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
        {list.filter((u) => u !== from).map((u) => (
          <li key={u} className="flex items-center justify-between gap-4 px-4 py-3 text-[15px]">
            <span className="text-slate-600">{u}</span>
            <span className="font-mono font-semibold tabular-nums text-slate-900 break-all text-right">{v.trim() ? fmt(convertUnit(x, g, from, u)) : "–"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function UnitConverter() {
  return <Tabs tabs={GROUPS.map((g) => ({ value: g, label: g, content: <Group g={g} /> }))} />;
}
