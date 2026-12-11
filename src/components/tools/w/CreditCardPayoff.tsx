"use client";
import React, { useState } from "react";
import { Input, Stat } from "@/components/ui/form";
import { payoff } from "@/lib/tools/calc3";
import { money } from "@/lib/tools/client";

export default function CreditCardPayoff() {
  const [b, setB] = useState("5000"), [apr, setApr] = useState("22"), [pay, setPay] = useState("200");
  const bal = Number(b) || 0, a = Number(apr) || 0, p = Number(pay) || 0, r = payoff(bal, a, p), minPay = (bal * a) / 1200;
  const yrs = Math.floor(r.months / 12), mo = r.months % 12;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label="Card balance" type="number" value={b} onChange={(e) => setB(e.target.value)} />
        <Input label="APR" type="number" suffix="%" value={apr} onChange={(e) => setApr(e.target.value)} />
        <Input label="Monthly payment" type="number" value={pay} onChange={(e) => setPay(e.target.value)} />
      </div>
      {Number.isFinite(r.months) ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Debt-free in" value={`${yrs ? `${yrs} yr ` : ""}${mo} mo`} strong />
          <Stat label="Interest paid" value={money(r.interest)} />
          <Stat label="Total paid" value={money(bal + r.interest)} />
        </div>
      ) : <p role="alert" className="text-sm text-rose-700">This payment never clears the debt: interest alone is about {money(minPay)} a month. Pay more than that.</p>}
    </div>
  );
}
