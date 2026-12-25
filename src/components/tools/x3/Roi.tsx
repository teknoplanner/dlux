"use client";
import React, { useState } from "react";
import { Input, Stat, Switch } from "@/components/ui/form";
import { fmt } from "@/lib/tools/client";
import { MAX, num, problem, roi } from "@/lib/tools/x3";
import { Answer, H, Note, Problem, Table, cash, useFields } from "./shared";

type V = { cost: string; extra: string; final: string; income: string; years: string };
const check = (v: V) => problem([["Amount invested", v.cost, 0.01, MAX], ["Fees and other costs", v.extra, 0, MAX], ["Value at the end", v.final, 0, MAX], ["Income received", v.income, 0, MAX], ["Years held", v.years, 0.01, 200]]);
const calc = (v: V) => roi(num(v.cost), num(v.extra), num(v.final), num(v.income), num(v.years));
const pct = (n: number) => (Number.isFinite(n) ? `${fmt(n)}%` : "–");

function Fields({ f }: { f: ReturnType<typeof useFields<V>>[1] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <Input label="Amount invested" {...f("cost")} />
      <Input label="Value at the end" {...f("final")} />
      <Input label="Income received" {...f("income")} />
      <Input label="Fees and costs" {...f("extra")} />
      <Input label="Years held" className="sm:col-span-2 lg:col-span-1" {...f("years")} />
    </div>
  );
}

export default function Roi() {
  const [a, fa] = useFields<V>({ cost: "10000", extra: "250", final: "13500", income: "900", years: "4" }), [b, fb] = useFields<V>({ cost: "10000", extra: "0", final: "12000", income: "0", years: "2" }), [two, setTwo] = useState(false);
  const badA = check(a), badB = two ? check(b) : "", bad = badA || (badB && `Investment B: ${badB}`), r = calc(a), s = calc(b), max = Math.max(num(a.cost) + num(a.extra), num(a.final) + num(a.income)) || 1;
  const bar = (label: string, parts: [string, number, string][]) => (
    <div className="space-y-1">
      <div className="flex justify-between text-sm text-slate-700"><span>{label}</span><b className="tabular-nums text-slate-900">{cash(parts.reduce((t, p) => t + p[1], 0))}</b></div>
      <div className="flex h-6 overflow-hidden rounded-md bg-slate-100" aria-hidden>{parts.map(([k, v, c]) => <span key={k} className={c} style={{ width: `${(v / max) * 100}%` }} />)}</div>
    </div>
  );
  return (
    <div className="space-y-6">
      {two && <H>Investment A</H>}
      <Fields f={fa} />
      <Switch checked={two} onChange={setTwo}>Compare with a second investment</Switch>
      {two && <><H>Investment B</H><Fields f={fb} /></>}
      {bad ? <Problem msg={bad} /> : (
        <>
          <Answer label={two ? "Investment A: total return" : "Return on investment"} value={pct(r.total)}>
            <p>{r.gain >= 0 ? "A gain" : "A loss"} of {cash(Math.abs(r.gain))}, or {pct(r.annual)} a year compounded over {fmt(num(a.years))} years.</p>
          </Answer>
          {two ? (
            <Table label="Both investments compared" head={["", "A", "B"]} rows={[["Gain or loss", cash(r.gain), cash(s.gain)], ["Total ROI", pct(r.total), pct(s.total)], ["Years held", fmt(num(a.years)), fmt(num(b.years))], ["Annualized ROI", pct(r.annual), pct(s.annual)], ["Better per year", r.annual >= s.annual ? "Yes" : "", s.annual >= r.annual ? "Yes" : ""]]} />
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                <Stat label="Annualized ROI" value={pct(r.annual)} />
                <Stat label={r.gain >= 0 ? "Gain" : "Loss"} value={cash(Math.abs(r.gain))} />
                <Stat label="Each 1.00 became" value={cash(1 + r.total / 100)} />
              </div>
              <div className="space-y-3">
                {bar("Money in (investment and costs)", [["cost", num(a.cost), "bg-slate-500"], ["extra", num(a.extra), "bg-slate-400"]])}
                {bar("Money back (end value and income)", [["final", num(a.final), "bg-emerald-700"], ["income", num(a.income), "bg-emerald-400"]])}
              </div>
            </>
          )}
          <Note>{num(a.years) < 1 ? "For periods under a year the annualized figure assumes you could repeat the same result all year, so read it with care. " : ""}Before tax. Money added or taken out along the way is not timed, so use this for one purchase and one sale.</Note>
        </>
      )}
    </div>
  );
}
