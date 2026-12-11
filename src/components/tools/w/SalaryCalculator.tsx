"use client";
import React, { useState } from "react";
import { Input, Segmented } from "@/components/ui/form";
import { hourlyFromYear, payFromHourly } from "@/lib/tools/calc2";
import { money } from "@/lib/tools/client";

const PERIODS = [["hour", "Hourly"], ["week", "Weekly"], ["month", "Monthly"], ["year", "Yearly"]] as const;

export default function SalaryCalculator() {
  const [amount, setAmount] = useState("25"), [per, setPer] = useState<(typeof PERIODS)[number][0]>("hour");
  const [hours, setHours] = useState("40"), [weeks, setWeeks] = useState("52");
  const hw = Number(hours) || 0, wy = Number(weeks) || 0, a = Number(amount) || 0;
  const year = per === "hour" ? a * hw * wy : per === "week" ? a * wy : per === "month" ? a * 12 : a;
  const r = payFromHourly(hourlyFromYear(year, hw, wy), hw, wy);
  const rows: [string, number][] = [["Hourly", r.hour], ["Daily (5-day week)", r.day], ["Weekly", r.week], ["Monthly", r.month], ["Yearly", r.year]];
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Pay" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <Segmented label="Per" value={per} onChange={setPer} options={PERIODS} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Hours per week" type="number" value={hours} onChange={(e) => setHours(e.target.value)} />
        <Input label="Paid weeks per year" type="number" value={weeks} onChange={(e) => setWeeks(e.target.value)} />
      </div>
      <table className="w-full overflow-hidden rounded-xl border border-slate-200 text-[15px]">
        <tbody className="divide-y divide-slate-100">
          {rows.map(([l, v]) => (
            <tr key={l}><td className="px-4 py-3 text-slate-700">{l}</td><td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-slate-900">{money(v)}</td></tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm text-slate-600">Before tax. With 52 paid weeks, holidays are counted as paid.</p>
    </div>
  );
}
