"use client";
import React, { useState } from "react";
import { Input, Segmented, Stat, Slider } from "@/components/ui/form";
import { tip } from "@/lib/tools/calc";

const money = (n: number) => n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function TipCalculator() {
  const [bill, setBill] = useState("64.50");
  const [pct, setPct] = useState("18");
  const [custom, setCustom] = useState("12");
  const [people, setPeople] = useState(2);
  const p = pct === "custom" ? Number(custom) || 0 : Number(pct);
  const r = tip(Number(bill) || 0, p, people);
  return (
    <div className="space-y-5">
      <Input label="Bill amount" type="number" value={bill} onChange={(e) => setBill(e.target.value)} />
      <Segmented label="Tip" value={pct} onChange={setPct} options={[["10", "10%"], ["15", "15%"], ["18", "18%"], ["20", "20%"], ["custom", "Custom"]]} />
      {pct === "custom" && <Input label="Custom tip" type="number" suffix="%" value={custom} onChange={(e) => setCustom(e.target.value)} />}
      <Slider label="People" value={people} onChange={setPeople} min={1} max={20} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Each person pays" value={money(r.each)} strong />
        <Stat label="Tip" value={money(r.tip)} />
        <Stat label="Total" value={money(r.total)} />
      </div>
    </div>
  );
}
