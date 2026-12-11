"use client";
import React, { useEffect, useState } from "react";
import { Input, Stat } from "@/components/ui/form";
import { isoWeek, weeksInYear } from "@/lib/tools/calc4";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function WeekNumber() {
  const [v, setV] = useState("");
  useEffect(() => setV(iso(new Date())), []);
  const d = v ? new Date(v + "T00:00") : null, w = d ? isoWeek(d) : null;
  const mon = d ? new Date(d) : null; if (mon) mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
  const sun = mon ? new Date(mon) : null; if (sun) sun.setDate(sun.getDate() + 6);
  const day = d ? Math.round((d.getTime() - new Date(d.getFullYear(), 0, 1).getTime()) / 864e5) + 1 : 0;
  const f = (x: Date) => x.toLocaleDateString(undefined, { day: "numeric", month: "short" });
  return (
    <div className="space-y-5">
      <Input label="Date" type="date" value={v} onChange={(e) => setV(e.target.value)} />
      {w && d && mon && sun && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="ISO week" value={`Week ${w.week}`} strong />
          <Stat label="Runs" value={`${f(mon)} to ${f(sun)}`} />
          <Stat label="Day of the year" value={`${day} of ${new Date(d.getFullYear(), 1, 29).getDate() === 29 ? 366 : 365}`} />
          <Stat label={`Weeks in ${w.year}`} value={weeksInYear(w.year)} />
        </div>
      )}
      {w && d && w.year !== d.getFullYear() && <p className="text-sm text-slate-700">This date belongs to week {w.week} of {w.year} under the ISO rule.</p>}
    </div>
  );
}
