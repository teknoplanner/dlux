"use client";
import React, { useState } from "react";
import { Input, Slider, Stat } from "@/components/ui/form";
import { loanPayment } from "@/lib/tools/calc";

const money = (n: number) => (Number.isFinite(n) ? n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "–");

export default function LoanCalculator() {
  const [amount, setAmount] = useState("20000");
  const [rate, setRate] = useState(7.5);
  const [years, setYears] = useState(5);
  const P = Number(amount), n = years * 12;
  const pay = P > 0 ? loanPayment(P, rate, n) : NaN;
  const rows: { y: number; interest: number; principal: number; balance: number }[] = [];
  let bal = P;
  for (let y = 1; y <= years && P > 0; y++) {
    let i = 0, p = 0;
    for (let k = 0; k < 12; k++) { const int = (bal * rate) / 1200; i += int; p += pay - int; bal -= pay - int; }
    rows.push({ y, interest: i, principal: p, balance: Math.max(0, bal) });
  }
  const total = pay * n;
  return (
    <div className="space-y-6">
      <Input label="Loan amount" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
      <div className="grid gap-6 sm:grid-cols-2">
        <Slider label="Interest rate (yearly)" value={rate} onChange={setRate} min={0} max={30} step={0.1} format={(v) => `${v.toFixed(1)}%`} />
        <Slider label="Term" value={years} onChange={setYears} min={1} max={40} format={(v) => `${v} years`} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Monthly payment" value={money(pay)} strong />
        <Stat label="Total interest" value={money(total - P)} />
        <Stat label="Total paid" value={money(total)} />
      </div>
      {rows.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[420px] text-sm tabular-nums">
            <thead className="bg-slate-50 text-left text-slate-600"><tr><th className="p-3">Year</th><th className="p-3 text-right">Principal</th><th className="p-3 text-right">Interest</th><th className="p-3 text-right">Balance</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.y} className="border-t border-slate-100"><td className="p-3">{r.y}</td><td className="p-3 text-right">{money(r.principal)}</td><td className="p-3 text-right">{money(r.interest)}</td><td className="p-3 text-right">{money(r.balance)}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
