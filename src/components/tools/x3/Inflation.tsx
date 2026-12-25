"use client";
import React, { useState } from "react";
import { Input, Segmented, Stat } from "@/components/ui/form";
import { fmt } from "@/lib/tools/client";
import { MAX, impliedRate, inflate, num, problem } from "@/lib/tools/x3";
import { Answer, LineChart, Note, Problem, cash, useFields } from "./shared";

export default function Inflation() {
  const [mode, setMode] = useState<"future" | "past" | "rate">("future"), [v, f] = useFields({ amount: "1000", rate: "3", years: "20", later: "1500" });
  const find = mode === "rate";
  const bad = problem([["Amount", v.amount, 0.01, MAX], ["Years", v.years, 0.1, 100], find ? ["Later price", v.later, 0.01, MAX] : ["Inflation rate", v.rate, -20, 200]]);
  const a = num(v.amount), y = num(v.years), r = bad ? 0 : find ? impliedRate(a, num(v.later), y) : num(v.rate), up = inflate(a, r, y), back = inflate(a, r, -y);
  const n = Math.max(1, Math.min(60, Math.ceil(y))), pts = Array.from({ length: n + 1 }, (_, i) => (i / n) * y), dir = mode === "past" ? -1 : 1;
  const yr = (x: number) => `${fmt(x, 1)} yr`;
  return (
    <div className="space-y-6">
      <Segmented label="Work out" value={mode} onChange={setMode} options={[["future", "Future"], ["past", "Past"], ["rate", "Rate"]]} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label={find ? "Price at the start" : "Amount today"} {...f("amount")} />
        {find ? <Input label="Price later" {...f("later")} /> : <Input label="Inflation per year" suffix="%" {...f("rate")} />}
        <Input label={mode === "past" ? "Years ago" : "Years"} {...f("years")} />
      </div>
      {bad ? <Problem msg={bad} /> : (
        <>
          <Answer label={mode === "future" ? `What costs ${cash(a)} today will cost` : mode === "past" ? `${cash(a)} today bought the same as` : "Average inflation per year"} value={mode === "future" ? cash(up) : mode === "past" ? cash(back) : `${fmt(r)}%`}>
            <p>{mode === "future" ? `After ${fmt(y)} years at ${fmt(r)}% a year.` : mode === "past" ? `${fmt(y)} years ago, if prices rose ${fmt(r)}% a year.` : `Takes ${cash(a)} to ${cash(num(v.later))} in ${fmt(y)} years.`}</p>
          </Answer>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Total price change" value={`${fmt((inflate(1, r, y) - 1) * 100, 1)}%`} />
            {mode === "past" ? <Stat label="1.00 back then is now" value={cash(inflate(1, r, y))} /> : <Stat label={`Buying power of ${cash(a)} kept as cash`} value={cash(back)} />}
            <Stat label="Prices double in" value={r > 0 ? yr(Math.log(2) / Math.log(1 + r / 100)) : "Never at this rate"} />
          </div>
          {mode === "past"
            ? <LineChart label="Same buying power, year by year" x={(i) => (i === n ? "Today" : `${yr(y - pts[i])} ago`)} series={[{ name: "Amount", values: pts.map((t) => inflate(a, r, t - y)) }]} />
            : <LineChart label="Price and buying power" x={(i) => (i ? yr(pts[i]) : "Start")} series={[{ name: "Price of the same goods", values: pts.map((t) => inflate(a, r, dir * t)) }, { name: `What ${cash(a)} in cash still buys`, values: pts.map((t) => inflate(a, r, -t)), dash: true }]} />}
          <Note>This page has no official price data. It uses only the rate you enter, the same every year. For real history, look up the consumer price index from your national statistics office and enter its average.</Note>
        </>
      )}
    </div>
  );
}
