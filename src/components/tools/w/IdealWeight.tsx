"use client";
import React, { useState } from "react";
import { Input, Segmented, Stat } from "@/components/ui/form";
import { idealWeight } from "@/lib/tools/calc4";
import { fmt } from "@/lib/tools/client";

export default function IdealWeight() {
  const [sex, setSex] = useState<"male" | "female">("female"), [unit, setUnit] = useState<"cm" | "ft">("cm"), [cm, setCm] = useState("165"), [ft, setFt] = useState("5"), [inch, setInch] = useState("5");
  const h = unit === "cm" ? Number(cm) || 0 : ((Number(ft) || 0) * 12 + (Number(inch) || 0)) * 2.54, r = idealWeight(sex, h);
  const kg = (v: number) => (unit === "cm" ? `${fmt(v, 1)} kg` : `${fmt(v * 2.2046, 0)} lb`);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Segmented label="Sex" value={sex} onChange={setSex} options={[["female", "Female"], ["male", "Male"]]} />
        <Segmented label="Units" value={unit} onChange={setUnit} options={[["cm", "cm / kg"], ["ft", "ft / lb"]]} />
      </div>
      {unit === "cm" ? <Input label="Height" type="number" suffix="cm" value={cm} onChange={(e) => setCm(e.target.value)} /> : (
        <div className="grid grid-cols-2 gap-4"><Input label="Feet" type="number" value={ft} onChange={(e) => setFt(e.target.value)} /><Input label="Inches" type="number" value={inch} onChange={(e) => setInch(e.target.value)} /></div>
      )}
      {h >= 140 && h <= 230 ? (
        <>
          <Stat label="Healthy weight range (BMI 18.5 to 24.9)" value={`${kg(r.bmiRange[0])} to ${kg(r.bmiRange[1])}`} strong />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Devine (1974)" value={kg(r.devine)} /><Stat label="Robinson (1983)" value={kg(r.robinson)} />
            <Stat label="Miller (1983)" value={kg(r.miller)} /><Stat label="Hamwi (1964)" value={kg(r.hamwi)} />
          </div>
        </>
      ) : <p role="alert" className="text-sm text-rose-700">These formulas are made for adult heights from 140 to 230 cm (4 ft 7 in to 7 ft 6 in).</p>}
    </div>
  );
}
