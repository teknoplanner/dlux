"use client";
import React, { useEffect, useState } from "react";
import { Input, Stat } from "@/components/ui/form";
import { ageOn, daysBetween } from "@/lib/tools/calc";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parse = (s: string) => { const [y, m, d] = s.split("-").map(Number); return y ? new Date(y, m - 1, d) : null; };

export default function AgeCalculator() {
  const [birth, setBirth] = useState("2000-01-01");
  const [on, setOn] = useState("");
  useEffect(() => setOn(iso(new Date())), []); // today only on the client, so the static page is not stale
  const b = parse(birth), o = parse(on);
  const valid = b && o && b <= o;
  const a = valid ? ageOn(b!, o!) : null;
  let next = 0;
  if (valid) {
    const y = o!.getFullYear();
    let nb = new Date(y, b!.getMonth(), b!.getDate());
    if (b!.getMonth() === 1 && b!.getDate() === 29 && nb.getMonth() !== 1) nb = new Date(y, 1, 28);
    if (nb < o!) nb = new Date(y + 1, b!.getMonth(), b!.getDate());
    next = daysBetween(o!, nb);
  }
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Date of birth" type="date" value={birth} max={on} onChange={(e) => setBirth(e.target.value)} />
        <Input label="Age on" type="date" value={on} onChange={(e) => setOn(e.target.value)} />
      </div>
      {a ? (
        <>
          <Stat label="Age" value={`${a.years} years, ${a.months} months, ${a.days} days`} strong />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Stat label="Total days" value={a.totalDays.toLocaleString()} />
            <Stat label="Total weeks" value={a.totalWeeks.toLocaleString()} />
            <Stat label="Next birthday" value={next === 0 ? "Today" : `in ${next} days`} />
          </div>
        </>
      ) : (
        <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Pick a date of birth that is on or before the “Age on” date.</p>
      )}
    </div>
  );
}
