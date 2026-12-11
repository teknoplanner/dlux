"use client";
import React, { useEffect, useState } from "react";
import { Input, Stat, Switch } from "@/components/ui/form";
import { daysBetween, businessDays } from "@/lib/tools/calc";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parse = (s: string) => { const [y, m, d] = s.split("-").map(Number); return y ? new Date(y, m - 1, d) : null; };

export default function DaysBetween() {
  const [a, setA] = useState(""), [b, setB] = useState(""), [incl, setIncl] = useState(false);
  useEffect(() => { const t = new Date(); setA(iso(t)); setB(iso(new Date(t.getFullYear(), 11, 31))); }, []);
  const da = parse(a), db = parse(b);
  const n = da && db ? daysBetween(da, db, incl) : NaN;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Start date" type="date" value={a} onChange={(e) => setA(e.target.value)} />
        <Input label="End date" type="date" value={b} onChange={(e) => setB(e.target.value)} />
      </div>
      <Switch checked={incl} onChange={setIncl}>Include the end date</Switch>
      {Number.isFinite(n) && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Days" value={n.toLocaleString()} strong />
          <Stat label="Weeks" value={`${Math.trunc(n / 7)} w ${Math.abs(n % 7)} d`} />
          <Stat label="Months (approx.)" value={(n / 30.4375).toFixed(1)} />
          <Stat label="Workdays (Mon to Fri)" value={businessDays(da!, db!).toLocaleString()} />
        </div>
      )}
    </div>
  );
}
