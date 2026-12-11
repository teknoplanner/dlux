"use client";
import React, { useState } from "react";
import { Input, Segmented, Stat } from "@/components/ui/form";
import { bodyFatClass, bodyFatNavy } from "@/lib/tools/calc3";
import { fmt } from "@/lib/tools/client";

export default function BodyFatCalculator() {
  const [sex, setSex] = useState<"male" | "female">("male"), [unit, setUnit] = useState<"cm" | "in">("cm");
  const [h, setH] = useState("178"), [neck, setNeck] = useState("38"), [waist, setWaist] = useState("86"), [hip, setHip] = useState("98"), [kg, setKg] = useState("");
  const k = unit === "in" ? 2.54 : 1, n = (s: string) => (Number(s) || 0) * k;
  const ok = n(h) > 0 && n(neck) > 0 && n(waist) > n(neck) && (sex === "male" || n(hip) > 0);
  const pct = ok ? bodyFatNavy(sex, n(h), n(neck), n(waist), n(hip)) : NaN, w = Number(kg) || 0;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Segmented label="Sex" value={sex} onChange={setSex} options={[["male", "Male"], ["female", "Female"]]} />
        <Segmented label="Units" value={unit} onChange={setUnit} options={[["cm", "Centimetres"], ["in", "Inches"]]} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Height" type="number" suffix={unit} value={h} onChange={(e) => setH(e.target.value)} />
        <Input label="Neck" hint="below the larynx" type="number" suffix={unit} value={neck} onChange={(e) => setNeck(e.target.value)} />
        <Input label="Waist" hint={sex === "male" ? "at the navel" : "narrowest point"} type="number" suffix={unit} value={waist} onChange={(e) => setWaist(e.target.value)} />
        {sex === "female" && <Input label="Hips" hint="widest point" type="number" suffix={unit} value={hip} onChange={(e) => setHip(e.target.value)} />}
        <Input label="Weight" hint="optional, for fat mass" type="number" suffix={unit === "cm" ? "kg" : "lb"} value={kg} onChange={(e) => setKg(e.target.value)} />
      </div>
      {ok ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Body fat" value={`${fmt(pct, 1)}%`} strong />
          <Stat label="Category" value={bodyFatClass(sex, pct)} />
          <Stat label="Fat mass" value={w ? `${fmt((w * pct) / 100, 1)} ${unit === "cm" ? "kg" : "lb"}` : "–"} />
        </div>
      ) : <p role="alert" className="text-sm text-rose-700">Enter all measurements. The waist must be larger than the neck.</p>}
    </div>
  );
}
