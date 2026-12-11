"use client";
import React, { useState } from "react";
import { Input, Segmented, Select, Stat } from "@/components/ui/form";
import { ACTIVITY, bmr } from "@/lib/tools/calc2";
import { fmt } from "@/lib/tools/client";

export default function CalorieCalculator() {
  const [units, setUnits] = useState<"metric" | "us">("metric"), [sex, setSex] = useState<"male" | "female">("female");
  const [age, setAge] = useState("30"), [w, setW] = useState("65"), [h, setH] = useState("168"), [act, setAct] = useState("light");
  const kg = units === "metric" ? Number(w) : Number(w) * 0.45359237, cm = units === "metric" ? Number(h) : Number(h) * 2.54;
  const ok = kg > 0 && cm > 0 && Number(age) > 0;
  const b = ok ? bmr(sex, kg, cm, Number(age)) : NaN, tdee = b * (ACTIVITY.find((a) => a[0] === act)?.[1] || 1.2);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Segmented label="Units" value={units} onChange={setUnits} options={[["metric", "kg / cm"], ["us", "lb / in"]]} />
        <Segmented label="Sex" value={sex} onChange={setSex} options={[["female", "Female"], ["male", "Male"]]} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label="Age" type="number" value={age} onChange={(e) => setAge(e.target.value)} />
        <Input label="Weight" type="number" suffix={units === "metric" ? "kg" : "lb"} value={w} onChange={(e) => setW(e.target.value)} />
        <Input label="Height" type="number" suffix={units === "metric" ? "cm" : "in"} value={h} onChange={(e) => setH(e.target.value)} />
      </div>
      <Select label="Activity" value={act} onChange={setAct} options={ACTIVITY.map(([v, , l]) => [v, l] as const)} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Stat label="Calories to keep your weight" value={`${fmt(tdee, 0)} kcal`} strong />
        <Stat label="Basal metabolic rate" value={`${fmt(b, 0)} kcal`} />
        <Stat label="Lose about 0.5 kg (1 lb) a week" value={`${fmt(Math.max(tdee - 500, sex === "male" ? 1500 : 1200), 0)} kcal`} />
        <Stat label="Gain about 0.5 kg (1 lb) a week" value={`${fmt(tdee + 500, 0)} kcal`} />
      </div>
      <p className="text-sm text-slate-600">An estimate for healthy adults. Pregnancy, illness and some medicines change what you need; ask a doctor or dietitian.</p>
    </div>
  );
}
