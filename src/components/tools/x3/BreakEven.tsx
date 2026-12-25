"use client";
import React from "react";
import { Input, Stat } from "@/components/ui/form";
import { fmt } from "@/lib/tools/client";
import { MAX, breakEven, num, problem } from "@/lib/tools/x3";
import { Answer, LineChart, Note, Problem, cash, useFields } from "./shared";

export default function BreakEven() {
  const [v, f] = useFields({ fixed: "12000", price: "40", variable: "16", target: "6000", sold: "800" });
  const F = num(v.fixed), p = num(v.price), c = num(v.variable), sold = num(v.sold), r = breakEven(F, p, c, num(v.target));
  const bad = problem([["Fixed costs", v.fixed, 0, MAX], ["Price per unit", v.price, 0.0001, MAX], ["Cost per unit", v.variable, 0, MAX], ["Profit goal", v.target, 0, MAX], ["Units you expect to sell", v.sold, 0, MAX]])
    || (r.contribution <= 0 ? "You lose or make nothing on every unit, so no volume breaks even. Raise the price or lower the cost per unit." : "");
  const top = Math.max(r.units * 2, r.targetUnits * 1.15, sold, 10), N = 40, q = Array.from({ length: N + 1 }, (_, i) => (i / N) * top), profit = sold * r.contribution - F;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label="Fixed costs" hint="per period" {...f("fixed")} />
        <Input label="Price per unit" {...f("price")} />
        <Input label="Cost per unit" hint="variable" {...f("variable")} />
        <Input label="Profit goal" hint="optional" {...f("target")} />
        <Input label="Units you expect to sell" hint="optional" {...f("sold")} />
      </div>
      {bad ? <Problem msg={bad} /> : (
        <>
          <Answer label="Break-even point" value={`${fmt(r.units, 0)} units`}><p>That is {cash(r.revenue)} in sales. Each unit leaves {cash(r.contribution)} ({fmt((r.contribution / p) * 100, 1)}% of the price) to pay fixed costs.</p></Answer>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Units to reach the profit goal" value={fmt(r.targetUnits, 0)} />
            <Stat label={`${profit >= 0 ? "Profit" : "Loss"} at ${fmt(sold, 0)} units`} value={cash(Math.abs(profit))} />
            <Stat label="Sales can drop before a loss" value={sold > r.units ? `${fmt((1 - r.units / sold) * 100, 1)}%` : "Already below"} />
          </div>
          <LineChart label="Sales and total cost" mark={(r.units / top) * N} x={(i) => `${fmt(q[i], 0)} units`} series={[{ name: "Sales", values: q.map((x) => x * p) }, { name: "Total cost", values: q.map((x) => F + x * c) }, { name: "Fixed costs", values: q.map(() => F), dash: true }]} />
          <Note>The dashed vertical line marks break-even. {cash(F)} ÷ ({cash(p)} - {cash(c)}) = {fmt(F / r.contribution)}, rounded up to whole units. Use the same period, such as a month, for fixed costs and units.</Note>
        </>
      )}
    </div>
  );
}
