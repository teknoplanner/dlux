"use client";
import React, { useState } from "react";
import { Input, Select, Slider, Stat } from "@/components/ui/form";
import { compound } from "@/lib/tools/calc";

const money = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 0 });

export default function CompoundInterest() {
  const [start, setStart] = useState("1000"), [monthly, setMonthly] = useState("100");
  const [rate, setRate] = useState(7), [years, setYears] = useState(20), [freq, setFreq] = useState(12);
  const rows = compound(Math.max(0, Number(start) || 0), rate, years, freq, Math.max(0, Number(monthly) || 0));
  const last = rows[rows.length - 1];
  const max = last?.balance || 1;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label="Starting amount" type="number" value={start} onChange={(e) => setStart(e.target.value)} />
        <Input label="Monthly deposit" type="number" value={monthly} onChange={(e) => setMonthly(e.target.value)} />
        <Select label="Compounding" value={freq} onChange={setFreq} options={[[1, "Yearly"], [4, "Quarterly"], [12, "Monthly"], [365, "Daily"]]} />
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <Slider label="Yearly rate" value={rate} onChange={setRate} min={0} max={20} step={0.1} format={(v) => `${v.toFixed(1)}%`} />
        <Slider label="Years" value={years} onChange={setYears} min={1} max={50} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label={`Balance after ${years} years`} value={money(last.balance)} strong />
        <Stat label="You put in" value={money(last.contributed)} />
        <Stat label="Interest earned" value={money(last.balance - last.contributed)} />
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold text-slate-800">Growth by year</p>
        <div className="flex h-40 items-end gap-[2px]" role="img" aria-label={`Balance grows from ${money(rows[0].balance)} to ${money(last.balance)}`}>
          {rows.map((r) => (
            <div key={r.year} className="flex flex-1 flex-col justify-end" style={{ height: "100%" }} title={`Year ${r.year}: ${money(r.balance)}`}>
              <div className="rounded-t-sm bg-emerald-600" style={{ height: `${((r.balance - r.contributed) / max) * 100}%` }} />
              <div className="bg-slate-300" style={{ height: `${(r.contributed / max) * 100}%` }} />
            </div>
          ))}
        </div>
        <p className="mt-2 flex gap-4 text-xs text-slate-600"><span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-slate-300" />Deposits</span><span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" />Interest</span></p>
      </div>
    </div>
  );
}
