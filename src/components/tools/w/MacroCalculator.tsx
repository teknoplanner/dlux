"use client";
import React, { useState } from "react";
import { Input, Segmented, Select, Slider, Stat } from "@/components/ui/form";
import { ACTIVITY, bmr } from "@/lib/tools/calc2";
import { macros } from "@/lib/tools/calc4";
import { fmt } from "@/lib/tools/client";

const GOALS = { lose: [-500, 2.0, "Lose fat"], keep: [0, 1.6, "Maintain"], gain: [300, 1.8, "Build muscle"] } as const;

export default function MacroCalculator() {
  const [sex, setSex] = useState<"male" | "female">("male"), [age, setAge] = useState("30"), [kg, setKg] = useState("75"), [cm, setCm] = useState("178");
  const [act, setAct] = useState<string>(String(ACTIVITY[2][1])), [goal, setGoal] = useState<keyof typeof GOALS>("keep"), [fat, setFat] = useState(30);
  const w = Number(kg) || 0, tdee = bmr(sex, w, Number(cm) || 0, Number(age) || 0) * Number(act), kcal = Math.max(sex === "male" ? 1500 : 1200, tdee + GOALS[goal][0]);
  const m = macros(kcal, w, GOALS[goal][1], fat);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Segmented label="Sex" value={sex} onChange={setSex} options={[["male", "Male"], ["female", "Female"]]} />
        <Segmented label="Goal" value={goal} onChange={setGoal} options={Object.entries(GOALS).map(([k, v]) => [k as keyof typeof GOALS, v[2]] as const)} />
        <Input label="Age" type="number" value={age} onChange={(e) => setAge(e.target.value)} />
        <Input label="Weight" type="number" suffix="kg" value={kg} onChange={(e) => setKg(e.target.value)} />
        <Input label="Height" type="number" suffix="cm" value={cm} onChange={(e) => setCm(e.target.value)} />
        <Select label="Activity" value={act} onChange={setAct} options={ACTIVITY.map(([, f, l]) => [String(f), l] as const)} />
      </div>
      <Slider label="Fat share of calories" value={fat} onChange={setFat} min={20} max={40} step={5} format={(v) => `${v}%`} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Calories" value={`${fmt(kcal, 0)} kcal`} strong />
        <Stat label="Protein" value={`${fmt(m.protein, 0)} g`} />
        <Stat label="Fat" value={`${fmt(m.fat, 0)} g`} />
        <Stat label="Carbs" value={`${fmt(m.carbs, 0)} g`} />
      </div>
      <p className="text-sm text-slate-600">Protein is set at {GOALS[goal][1]} g per kg of body weight for this goal. Not for pregnancy, kidney disease or under-18s.</p>
    </div>
  );
}
