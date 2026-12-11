"use client";
import React, { useEffect, useState } from "react";
import { Input, Segmented, Select, Stat } from "@/components/ui/form";

export default function DateCalculator() {
  const [start, setStart] = useState(""), [n, setN] = useState("90"), [unit, setUnit] = useState<"d" | "w" | "m" | "y">("d"), [dir, setDir] = useState<"add" | "sub">("add");
  useEffect(() => { const d = new Date(); setStart(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`); }, []);
  let out: Date | null = null;
  if (start && n !== "") {
    const [y, m, d] = start.split("-").map(Number), k = (dir === "add" ? 1 : -1) * Math.trunc(+n);
    out = unit === "d" ? new Date(y, m - 1, d + k) : unit === "w" ? new Date(y, m - 1, d + 7 * k) : unit === "m" ? new Date(y, m - 1 + k, 1) : new Date(y + k, m - 1, 1);
    // Months and years keep the day of month, clamped to the end of a shorter month (Jan 31 + 1 month = Feb 28/29).
    if (unit === "m" || unit === "y") out.setDate(Math.min(d, new Date(out.getFullYear(), out.getMonth() + 1, 0).getDate()));
  }
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Start date" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
        <Segmented label="Add or subtract" value={dir} onChange={setDir} options={[["add", "Add"], ["sub", "Subtract"]]} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Amount" type="number" value={n} onChange={(e) => setN(e.target.value)} />
        <Select label="Unit" value={unit} onChange={setUnit} options={[["d", "Days"], ["w", "Weeks"], ["m", "Months"], ["y", "Years"]]} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Stat label="Result" value={out && !isNaN(+out) ? out.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : "–"} strong />
        <Stat label="Day of the week" value={out && !isNaN(+out) ? out.toLocaleDateString(undefined, { weekday: "long" }) : "–"} />
      </div>
    </div>
  );
}
