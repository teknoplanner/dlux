"use client";
import React, { useState } from "react";
import { Input, Stat } from "@/components/ui/form";
import { militaryToCivil } from "@/lib/tools/calc4";

export default function MilitaryTime() {
  const [mil, setMil] = useState("1430"), [civ, setCiv] = useState("14:30");
  const c = militaryToCivil(mil), [ch, cm] = civ.split(":").map(Number);
  return (
    <div className="space-y-6">
      <div className="grid items-end gap-4 sm:grid-cols-2">
        <Input label="Military time" hint="e.g. 0745 or 1900" value={mil} maxLength={5} inputMode="numeric" onChange={(e) => setMil(e.target.value)} />
        <Stat label="Standard time" value={c ?? "Enter 0000 to 2359"} strong />
      </div>
      <div className="grid items-end gap-4 sm:grid-cols-2">
        <Input label="Standard time" type="time" value={civ} onChange={(e) => setCiv(e.target.value)} />
        <Stat label="Military time" value={civ ? `${String(ch).padStart(2, "0")}${String(cm).padStart(2, "0")} hours` : "–"} strong />
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-center text-sm">
          <caption className="sr-only">Military time chart</caption>
          <tbody>
            {Array.from({ length: 6 }, (_, r) => (
              <tr key={r} className="border-t border-slate-100 first:border-0">
                {Array.from({ length: 4 }, (_, k) => { const h = r + k * 6; return <td key={k} className="p-2"><strong>{String(h).padStart(2, "0")}00</strong> <span className="text-slate-600">{h % 12 || 12} {h < 12 ? "AM" : "PM"}</span></td>; })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
