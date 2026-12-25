"use client";
import React, { useState } from "react";
import { Checkbox, Input, Select, Stat } from "@/components/ui/form";
import { MAX, autoLoan, loanCost, num, problem } from "@/lib/tools/x3";
import { Answer, H, Note, Parts, Problem, Table, cash, useFields } from "./shared";

const TERMS = [24, 36, 48, 60, 72, 84];
export default function AutoLoan() {
  const [v, f] = useFields({ price: "32000", trade: "6000", owed: "0", down: "3000", tax: "7", fees: "600", rate: "7" }), [term, setTerm] = useState(60), [after, setAfter] = useState(true);
  const i = { price: num(v.price), trade: num(v.trade), owed: num(v.owed), down: num(v.down), taxPct: num(v.tax), fees: num(v.fees), taxAfterTrade: after }, c = autoLoan(i), rate = num(v.rate);
  const bad = problem([["Car price", v.price, 0.01, MAX], ["Trade-in value", v.trade, 0, MAX], ["Owed on trade-in", v.owed, 0, MAX], ["Down payment", v.down, 0, MAX], ["Sales tax", v.tax, 0, 200], ["Fees", v.fees, 0, MAX], ["Interest rate", v.rate, 0, 100]])
    || (c.loan <= 0 ? "Your trade-in and down payment cover the whole price, so there is nothing to borrow." : "");
  const rows = TERMS.map((t) => loanCost(c.loan, rate, t)), me = rows[TERMS.indexOf(term)];
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Input label="Car price" {...f("price")} />
        <Input label="Down payment" {...f("down")} />
        <Input label="Trade-in value" {...f("trade")} />
        <Input label="Still owed on trade-in" {...f("owed")} />
        <Input label="Sales tax" suffix="%" {...f("tax")} />
        <Input label="Title and other fees" {...f("fees")} />
        <Input label="Interest rate (APR)" suffix="%" {...f("rate")} />
        <Select label="Loan term" value={term} onChange={setTerm} options={TERMS.map((t) => [t, `${t} months`] as const)} />
      </div>
      <Checkbox checked={after} onChange={setAfter}>Tax the price after the trade-in is taken off (the rule in many US states)</Checkbox>
      {bad ? <Problem msg={bad} /> : (
        <>
          <Answer label="Monthly payment" value={cash(me.pay)}><p>You borrow {cash(c.loan)} and pay {cash(me.interest)} in interest over {term} months.</p></Answer>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Sales tax" value={cash(c.tax)} />
            <Stat label="Amount borrowed" value={cash(c.loan)} />
            <Stat label="Total cost of the car" value={cash(i.price + c.tax + i.fees + me.interest)} />
          </div>
          <Parts label="Where the total goes" parts={[["Car price", i.price], ["Interest", me.interest], ["Sales tax", c.tax], ["Fees", i.fees]]} />
          <div className="space-y-2">
            <H>Compare loan terms</H>
            <Table label="Payment and interest for each loan term" head={["Months", "Per month", "Interest", "Loan total"]} mark={TERMS.indexOf(term)} rows={rows.map((r) => [r.months, cash(r.pay), cash(r.interest), cash(r.pay * r.months)])} />
          </div>
          <Note>The table uses the same rate for every term. Lenders often charge more for long loans, so change the rate when you compare real offers. Estimate only: tax rules and fees differ by place and dealer.</Note>
        </>
      )}
    </div>
  );
}
