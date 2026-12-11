"use client";
import React, { useState } from "react";
import { Input, Slider, Stat } from "@/components/ui/form";
import { dueDate } from "@/lib/tools/calc3";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const long = (d: Date) => d.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });

export default function DueDate() {
  const [lmp, setLmp] = useState(() => { const d = new Date(); d.setDate(d.getDate() - 70); return iso(d); }), [cycle, setCycle] = useState(28);
  const start = lmp ? new Date(lmp + "T00:00") : null, due = start ? dueDate(start, cycle) : null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = start ? Math.round((today.getTime() - start.getTime()) / 864e5) - (cycle - 28) : 0;
  const tri = days < 98 ? "First trimester" : days < 196 ? "Second trimester" : "Third trimester";
  const valid = start && days >= 0 && days <= 300;
  return (
    <div className="space-y-5">
      <Input label="First day of your last period" type="date" value={lmp} max={iso(new Date())} onChange={(e) => setLmp(e.target.value)} />
      <Slider label="Average cycle length" value={cycle} onChange={setCycle} min={21} max={40} format={(v) => `${v} days`} />
      {due && valid ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Estimated due date" value={long(due)} strong />
          <Stat label="How far along" value={`${Math.floor(days / 7)} weeks ${days % 7} days`} />
          <Stat label="Stage" value={tri} />
        </div>
      ) : <p role="alert" className="text-sm text-rose-700">Pick a date within the last 43 weeks.</p>}
      <p className="text-sm text-slate-600">Only about 4% of babies arrive on the due date. An early ultrasound gives a more accurate date; follow your midwife or doctor.</p>
    </div>
  );
}
