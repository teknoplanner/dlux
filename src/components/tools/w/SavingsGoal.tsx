"use client";
import React, { useState } from "react";
import { Input, Stat } from "@/components/ui/form";
import { savingsMonthly } from "@/lib/tools/calc3";
import { money } from "@/lib/tools/client";

export default function SavingsGoal() {
  const [goal, setGoal] = useState("10000"), [start, setStart] = useState("1000"), [rate, setRate] = useState("4"), [months, setMonths] = useState("24");
  const g = Number(goal) || 0, s = Number(start) || 0, m = Math.round(Number(months) || 0), per = savingsMonthly(g, s, Number(rate) || 0, m);
  const paid = s + Math.max(0, per) * m;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Savings goal" type="number" value={goal} onChange={(e) => setGoal(e.target.value)} />
        <Input label="Already saved" type="number" value={start} onChange={(e) => setStart(e.target.value)} />
        <Input label="Interest rate" hint="per year" type="number" suffix="%" value={rate} onChange={(e) => setRate(e.target.value)} />
        <Input label="Time to reach it" type="number" suffix="months" value={months} onChange={(e) => setMonths(e.target.value)} />
      </div>
      {m > 0 ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Save each month" value={per <= 0 ? "Nothing more needed" : money(per)} strong />
          <Stat label="Each week (about)" value={per <= 0 ? "–" : money((per * 12) / 52)} />
          <Stat label="Interest earned" value={money(Math.max(0, g - paid))} />
        </div>
      ) : <p role="alert" className="text-sm text-rose-700">Enter at least 1 month.</p>}
    </div>
  );
}
