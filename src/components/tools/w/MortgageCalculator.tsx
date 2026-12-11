"use client";
import React, { useState } from "react";
import { Input, Segmented, Slider, Stat } from "@/components/ui/form";
import { loanPayment } from "@/lib/tools/calc";
import { money } from "@/lib/tools/client";

export default function MortgageCalculator() {
  const [price, setPrice] = useState("350000"), [down, setDown] = useState(20), [rate, setRate] = useState(6.5);
  const [years, setYears] = useState("30"), [tax, setTax] = useState("1.1"), [ins, setIns] = useState("1500");
  const p = Number(price) || 0, loan = p * (1 - down / 100), n = Number(years) * 12;
  const pi = loanPayment(loan, rate, n), taxM = (p * (Number(tax) || 0)) / 100 / 12, insM = (Number(ins) || 0) / 12;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Home price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
        <Slider label="Down payment" value={down} onChange={setDown} min={0} max={60} format={(v) => `${v}% (${money(p * v / 100)})`} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Interest rate" value={rate} onChange={setRate} min={0} max={15} step={0.05} format={(v) => `${v.toFixed(2)}%`} />
        <Segmented label="Loan term" value={years} onChange={setYears} options={[["10", "10 yr"], ["15", "15 yr"], ["20", "20 yr"], ["30", "30 yr"]]} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Property tax per year" type="number" suffix="%" value={tax} onChange={(e) => setTax(e.target.value)} />
        <Input label="Home insurance per year" type="number" value={ins} onChange={(e) => setIns(e.target.value)} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Stat label="Monthly payment (all in)" value={money(pi + taxM + insM)} strong />
        <Stat label="Principal and interest" value={money(pi)} />
        <Stat label="Loan amount" value={money(loan)} />
        <Stat label="Total interest over the term" value={money(pi * n - loan)} />
      </div>
    </div>
  );
}
