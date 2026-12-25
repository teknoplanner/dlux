"use client";
import React, { useState } from "react";
import { Input, Slider, Stat } from "@/components/ui/form";
import { MAX, num, problem, rentVsBuy } from "@/lib/tools/x3";
import { Answer, LineChart, Note, Problem, cash, useFields } from "./shared";

export default function RentVsBuy() {
  const [v, f] = useFields({ price: "350000", down: "20", rate: "6.5", term: "30", tax: "1.1", maint: "1", other: "1500", buy: "3", sell: "6", home: "3", rent: "1900", rentUp: "3", ret: "5" }), [stay, setStay] = useState(10);
  const bad = problem([["Home price", v.price, 0.01, MAX], ["Down payment", v.down, 0, 100], ["Mortgage rate", v.rate, 0, 100], ["Mortgage term", v.term, 1, 50], ["Monthly rent", v.rent, 0, MAX], ["Rent increase", v.rentUp, -10, 50], ["Property tax", v.tax, 0, 20], ["Maintenance", v.maint, 0, 20], ["Insurance and other costs", v.other, 0, MAX], ["Buying costs", v.buy, 0, 50], ["Selling costs", v.sell, 0, 50], ["Home price growth", v.home, -20, 50], ["Investment return", v.ret, -20, 50]]);
  const r = bad ? null : rentVsBuy({ price: num(v.price), downPct: num(v.down), rate: num(v.rate), term: Math.round(num(v.term)), taxPct: num(v.tax), maintPct: num(v.maint), other: num(v.other), buyPct: num(v.buy), sellPct: num(v.sell), homePct: num(v.home), rent: num(v.rent), rentPct: num(v.rentUp), returnPct: num(v.ret) });
  const at = r?.rows[stay], diff = at ? at.buy - at.rent : 0;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label="Home price" {...f("price")} />
        <Input label="Down payment" suffix="%" {...f("down")} />
        <Input label="Monthly rent" hint="similar home" {...f("rent")} />
        <Input label="Mortgage rate" suffix="%" {...f("rate")} />
        <Input label="Mortgage term" suffix="years" {...f("term")} />
        <Input label="Rent increase" hint="per year" suffix="%" {...f("rentUp")} />
      </div>
      <details className="group rounded-xl border border-slate-200 p-4">
        <summary className="cursor-pointer rounded text-sm font-semibold text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600">Assumptions: growth, taxes and costs</summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input label="Home price growth" suffix="%/yr" {...f("home")} />
          <Input label="Investment return" suffix="%/yr" {...f("ret")} />
          <Input label="Property tax" suffix="%/yr" {...f("tax")} />
          <Input label="Maintenance" suffix="%/yr" {...f("maint")} />
          <Input label="Insurance, dues" hint="per year" {...f("other")} />
          <Input label="Buying costs" suffix="%" {...f("buy")} />
          <Input label="Selling costs" suffix="%" {...f("sell")} />
        </div>
      </details>
      <Slider label="How long you will stay" value={stay} onChange={setStay} min={1} max={30} format={(y) => `${y} ${y === 1 ? "year" : "years"}`} />
      {!r || !at ? <Problem msg={bad} /> : (
        <>
          <Answer label={`If you stay ${stay} ${stay === 1 ? "year" : "years"}`} value={Math.abs(diff) < 0.5 ? "It is a tie" : diff > 0 ? "Buying wins" : "Renting wins"}>
            <p>You end up {cash(Math.abs(diff))} better off by {diff > 0 ? "buying" : "renting"}. {r.breakEven ? `Buying first pulls ahead in year ${r.breakEven}.` : "Buying does not pull ahead within 30 years with these numbers."}</p>
          </Answer>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="First month if you buy" value={cash(r.monthOne.buy)} />
            <Stat label="First month if you rent" value={cash(r.monthOne.rent)} />
            <Stat label={`Buyer owns after ${stay} yr`} value={cash(at.buy)} />
            <Stat label={`Renter owns after ${stay} yr`} value={cash(at.rent)} />
          </div>
          <LineChart label="What each person owns" x={(i) => `Year ${i}`} mark={r.breakEven ?? undefined} series={[{ name: "Buyer", values: r.rows.map((x) => x.buy) }, { name: "Renter", values: r.rows.map((x) => x.rent), dash: true }]} />
          <Note>Both people start with the same cash and spend the same each month. The one with the lower monthly cost invests the difference. The buyer&apos;s figure is the home after selling costs and the mortgage, plus any investments. Income tax effects and mortgage insurance are left out. The dashed vertical line is the break-even year. Estimate only, not advice.</Note>
        </>
      )}
    </div>
  );
}
