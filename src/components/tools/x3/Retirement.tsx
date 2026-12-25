"use client";
import React, { useState } from "react";
import { Input, Stat, Switch } from "@/components/ui/form";
import { MAX, num, problem, retirement } from "@/lib/tools/x3";
import { Answer, LineChart, Note, Problem, cash, useFields } from "./shared";

export default function Retirement() {
  const [v, f] = useFields({ age: "35", retire: "65", until: "90", savings: "50000", add: "800", pre: "6", post: "4", inflation: "2.5", spend: "3000", income: "1200" }), [raise, setRaise] = useState(true);
  const age = Math.round(num(v.age)), retire = Math.round(num(v.retire)), until = Math.round(num(v.until));
  const bad = problem([["Your age", v.age, 1, 100], ["Retirement age", v.retire, 1, 100], ["Plan until age", v.until, 1, 115], ["Saved so far", v.savings, 0, MAX], ["Saved each month", v.add, 0, MAX], ["Return before retirement", v.pre, -20, 30], ["Return in retirement", v.post, -20, 30], ["Inflation", v.inflation, 0, 50], ["Monthly spending", v.spend, 0, MAX], ["Other income", v.income, 0, MAX]])
    || (retire < age ? "Retirement age must be your age now or later." : until <= retire ? "The plan must run past your retirement age." : "");
  const r = bad ? null : retirement({ age, retire, until, savings: num(v.savings), add: num(v.add), raise, pre: num(v.pre), post: num(v.post), inflation: num(v.inflation), spend: num(v.spend), income: num(v.income) });
  const ok = r && (r.runsOutAge === null || r.runsOutAge >= until);
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Input label="Your age" {...f("age")} />
        <Input label="Retire at" {...f("retire")} />
        <Input label="Plan until age" className="col-span-2 sm:col-span-1" {...f("until")} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Saved so far" {...f("savings")} />
        <Input label="Saved each month" {...f("add")} />
        <Input label="Spending when retired" hint="per month" {...f("spend")} />
        <Input label="Pension, other income" hint="per month" {...f("income")} />
      </div>
      <p className="!mt-2 text-sm text-slate-600">Enter spending and pension at today&apos;s prices. Both rise with inflation.</p>
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label="Return before" hint="per year" suffix="%" {...f("pre")} />
        <Input label="Return when retired" hint="per year" suffix="%" {...f("post")} />
        <Input label="Inflation" hint="per year" suffix="%" {...f("inflation")} />
      </div>
      <Switch checked={raise} onChange={setRaise}>Raise my monthly saving with inflation</Switch>
      {!r ? <Problem msg={bad} /> : (
        <>
          <Answer label={`Savings at ${retire}, in today's money`} value={cash(r.real)}>
            <p>{ok ? (r.runsOutAge === null ? `Your savings last past age ${until}, to 120 or beyond at this pace.` : `Your savings last to about age ${Math.floor(r.runsOutAge)}, past your plan of ${until}.`) : `Your savings run out at about age ${Math.floor(r.runsOutAge!)}, before your plan of ${until}.`} The balance shown on your account would be {cash(r.atRetire)}.</p>
          </Answer>
          <div className="grid gap-3 sm:grid-cols-2">
            <Stat label={`You could spend each month until ${until} (today's prices)`} value={cash(r.safe)} />
            <Stat label="You plan to spend each month" value={cash(num(v.spend))} />
          </div>
          <LineChart label="Savings by age" x={(i) => `Age ${r.rows[i].age}`} mark={retire - age} series={[{ name: "In today's money", values: r.rows.map((x) => x.real) }, { name: "Account balance", values: r.rows.map((x) => x.balance), dash: true }]} />
          <Note>The dashed vertical line marks retirement. This is an estimate with steady returns, before tax and fund fees. Real markets go up and down, so treat it as a starting point and not as financial advice.</Note>
        </>
      )}
    </div>
  );
}
