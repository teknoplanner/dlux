"use client";
import React, { useState } from "react";
import { Input, Stat } from "@/components/ui/form";
import { finalNeeded } from "@/lib/tools/calc2";
import { fmt } from "@/lib/tools/client";

export default function FinalGrade() {
  const [cur, setCur] = useState("84"), [target, setTarget] = useState("90"), [w, setW] = useState("30");
  const need = finalNeeded(+cur, +target, +w);
  const msg = !Number.isFinite(need) || +w <= 0 ? "Enter the weight of the final." : need > 100 ? "Above 100%: only possible with extra credit." : need <= 0 ? "You have this grade already, even with 0 on the final." : "Within reach.";
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label="Current grade" type="number" suffix="%" value={cur} onChange={(e) => setCur(e.target.value)} />
        <Input label="Grade you want" type="number" suffix="%" value={target} onChange={(e) => setTarget(e.target.value)} />
        <Input label="Final exam weight" type="number" suffix="%" value={w} onChange={(e) => setW(e.target.value)} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Stat label="Score you need on the final" value={Number.isFinite(need) && +w > 0 ? `${fmt(need)}%` : "–"} strong />
        <Stat label="What that means" value={<span className="text-base">{msg}</span>} />
      </div>
    </div>
  );
}
