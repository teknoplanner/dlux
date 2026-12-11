"use client";
import React, { useState } from "react";
import { Textarea, Segmented, Stat } from "@/components/ui/form";
import { parseNumbers, stats } from "@/lib/tools/calc2";
import { fmt } from "@/lib/tools/client";

export default function StandardDeviation() {
  const [t, setT] = useState("2, 4, 4, 4, 5, 5, 7, 9"), [kind, setKind] = useState<"sample" | "population">("sample");
  const s = stats(parseNumbers(t));
  const sd = s ? (kind === "sample" ? s.sampleSd : s.sd) : NaN;
  return (
    <div className="space-y-5">
      <Textarea label="Data set" hint="commas, spaces or new lines" value={t} onChange={(e) => setT(e.target.value)} rows={5} />
      <Segmented label="Your data is" value={kind} onChange={setKind} options={[["sample", "A sample (n − 1)"], ["population", "The whole population (n)"]]} />
      {s && s.n > (kind === "sample" ? 1 : 0) ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <Stat label="Standard deviation" value={fmt(sd, 6)} strong />
          <Stat label="Variance" value={fmt(sd * sd, 6)} />
          <Stat label="Mean" value={fmt(s.mean, 6)} />
          <Stat label="Count" value={s.n} />
        </div>
      ) : <p className="rounded-xl bg-slate-50 p-4 text-slate-600">A sample needs at least two numbers.</p>}
    </div>
  );
}
