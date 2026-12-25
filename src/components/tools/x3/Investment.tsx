"use client";
import React, { useState } from "react";
import { Input, Select, Stat } from "@/components/ui/form";
import { savingsMonthly } from "@/lib/tools/calc3";
import { fmt } from "@/lib/tools/client";
import { MAX, futureValue, num, problem, solveMonths, solveRate } from "@/lib/tools/x3";
import { Answer, LineChart, Note, Problem, cash, span, useFields } from "./shared";

type Mode = "end" | "add" | "rate" | "time";
export default function Investment() {
  const [mode, setMode] = useState<Mode>("end"), [v, f] = useFields({ start: "10000", add: "300", rate: "6", years: "15", target: "100000" });
  let bad = problem([["Starting amount", v.start, 0, MAX], ...(mode !== "add" ? [["Monthly deposit", v.add, 0, MAX] as [string, string, number, number]] : []), ...(mode !== "rate" ? [["Yearly return", v.rate, -50, 100] as [string, string, number, number]] : []), ...(mode !== "time" ? [["Years", v.years, 0.1, 80] as [string, string, number, number]] : []), ...(mode !== "end" ? [["Target", v.target, 0.01, MAX] as [string, string, number, number]] : [])]);
  const start = num(v.start), target = num(v.target);
  let add = num(v.add), rate = num(v.rate), months = Math.max(1, Math.round(num(v.years) * 12));
  if (!bad && mode === "add") { add = savingsMonthly(target, start, rate, months); if (add < 0) add = 0; }
  if (!bad && mode === "rate") { rate = solveRate(start, add, months, target); if (!Number.isFinite(rate)) bad = "No return between -99% and 1,000% a year gets from these amounts to this target. Check the numbers."; }
  if (!bad && mode === "time") { months = solveMonths(start, add, rate, target); if (!Number.isFinite(months)) bad = "This plan never reaches the target. Add a monthly deposit or a higher return."; else if (months > 1200) bad = "This would take more than 100 years. Raise the deposit or the return."; }
  const end = futureValue(start, add, rate, months), put = start + add * months;
  const step = Math.max(1, Math.ceil(months / 60)), pts = Array.from({ length: Math.ceil(months / step) + 1 }, (_, i) => Math.min(months, i * step));
  const answer = { end: ["Value at the end", cash(end)], add: ["Deposit each month", cash(add)], rate: ["Return needed per year", `${fmt(rate)}%`], time: ["Time to reach the target", span(months)] }[mode];
  return (
    <div className="space-y-6">
      <Select label="Work out" value={mode} onChange={setMode} options={[["end", "End value"], ["add", "Monthly deposit"], ["rate", "Return I need"], ["time", "Time it takes"]]} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Starting amount" {...f("start")} />
        {mode !== "add" && <Input label="Monthly deposit" {...f("add")} />}
        {mode !== "end" && <Input label="Target amount" {...f("target")} />}
        {mode !== "rate" && <Input label="Yearly return" suffix="%" {...f("rate")} />}
        {mode !== "time" && <Input label="Time" suffix="years" {...f("years")} />}
      </div>
      {bad ? <Problem msg={bad} /> : (
        <>
          <Answer label={answer[0]} value={answer[1]}>
            {mode === "add" && add === 0 ? <p>The starting amount reaches the target by itself.</p> : <p>{cash(start)} now and {cash(add)} a month at {fmt(rate)}% for {span(months)} grows to {cash(end)}.</p>}
          </Answer>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="You put in" value={cash(put)} />
            <Stat label={end >= put ? "Growth" : "Loss"} value={cash(end - put)} />
            <Stat label="Growth as part of the end value" value={end > 0 ? `${fmt(((end - put) / end) * 100, 0)}%` : "–"} />
          </div>
          {months > 0 && <LineChart label="Growth over time" x={(i) => span(pts[i])} series={[{ name: "Value", values: pts.map((m) => futureValue(start, add, rate, m)) }, { name: "Money put in", values: pts.map((m) => start + add * m), dash: true }]} />}
          <Note>Returns are added monthly (yearly rate divided by 12) and deposits go in at the end of each month. Fees, tax and inflation are left out. Real returns vary from year to year, so this is an estimate and not advice.</Note>
        </>
      )}
    </div>
  );
}
