"use client";
import React, { useState } from "react";
import { Input, Segmented, Stat } from "@/components/ui/form";
import { simpleInterest } from "@/lib/tools/calc3";
import { money } from "@/lib/tools/client";

export default function SimpleInterest() {
  const [p, setP] = useState("1000"), [r, setR] = useState("5"), [t, setT] = useState("3"), [unit, setUnit] = useState<"years" | "months" | "days">("years");
  const years = (Number(t) || 0) / (unit === "years" ? 1 : unit === "months" ? 12 : 365), i = simpleInterest(Number(p) || 0, Number(r) || 0, years);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label="Principal" type="number" value={p} onChange={(e) => setP(e.target.value)} />
        <Input label="Rate per year" type="number" suffix="%" value={r} onChange={(e) => setR(e.target.value)} />
        <Input label="Time" type="number" value={t} onChange={(e) => setT(e.target.value)} />
      </div>
      <Segmented label="Time is in" value={unit} onChange={setUnit} options={[["years", "Years"], ["months", "Months"], ["days", "Days"]]} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Stat label="Interest" value={money(i)} strong />
        <Stat label="Total" value={money((Number(p) || 0) + i)} />
      </div>
    </div>
  );
}
