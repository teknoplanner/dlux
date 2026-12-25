"use client";
import React from "react";
import { Input, Slider, Stat } from "@/components/ui/form";
import { fmt } from "@/lib/tools/client";
import { MAX, freelance, num, problem } from "@/lib/tools/x3";
import { Answer, Note, Parts, Problem, cash, useFields } from "./shared";

export default function FreelanceRate() {
  const [v, f, set] = useFields({ income: "48000", costs: "6000", tax: "25", buffer: "10", hours: "40", billable: "60", off: "7" });
  const bad = problem([["Income goal", v.income, 0.01, MAX], ["Business costs", v.costs, 0, MAX], ["Tax rate", v.tax, 0, 90], ["Safety margin", v.buffer, 0, 200], ["Hours per week", v.hours, 1, 100], ["Weeks off", v.off, 0, 51]]);
  const r = freelance({ income: num(v.income), costs: num(v.costs), taxPct: num(v.tax), bufferPct: num(v.buffer), hours: num(v.hours), billablePct: num(v.billable), weeksOff: num(v.off) }), day = (num(v.hours) / 5) * r.rate;
  const per = (n: number) => n / r.hours;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label="Income you want" hint="per year, after tax" {...f("income")} />
        <Input label="Business costs" hint="per year" {...f("costs")} />
        <Input label="Tax on profit" suffix="%" {...f("tax")} />
        <Input label="Work hours per week" {...f("hours")} />
        <Input label="Weeks off per year" hint="holiday, sick" {...f("off")} />
        <Input label="Safety margin" suffix="%" {...f("buffer")} />
      </div>
      <Slider label="Hours you can bill to clients" value={num(v.billable)} onChange={(b) => set({ billable: String(b) })} min={10} max={100} step={5} format={(b) => `${b}%`} />
      {bad ? <Problem msg={bad} /> : (
        <>
          <Answer label="Charge at least, per hour" value={cash(r.rate)}><p>{fmt(r.hours, 0)} billable hours a year: {fmt(r.weeks, 1)} weeks × {fmt(num(v.hours))} hours × {v.billable}%.</p></Answer>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label={`Day rate (${fmt(num(v.hours) / 5, 1)} hours)`} value={cash(day)} />
            <Stat label="To invoice per month" value={cash(r.revenue / 12)} />
            <Stat label="To invoice per year" value={cash(r.revenue)} />
          </div>
          <Parts label="Where each billed hour goes" parts={[["Your income after tax", per(num(v.income))], ["Tax", per(r.tax)], ["Business costs", per(num(v.costs))], ["Safety margin", per(r.buffer)]]} />
          <Note>The rest of your week goes to email, quotes, bookkeeping and finding work, which nobody pays for. Tax is one flat rate here. Real systems have bands, allowances and social contributions, so check with a local accountant. Estimate only.</Note>
        </>
      )}
    </div>
  );
}
