"use client";
import React, { useState } from "react";
import { Input, Segmented, Stat, Switch } from "@/components/ui/form";
import { fuelCost } from "@/lib/tools/calc4";
import { fmt, money } from "@/lib/tools/client";

export default function FuelCost() {
  const [u, setU] = useState<"l100" | "kml" | "mpg">("l100"), [dist, setDist] = useState("250"), [eco, setEco] = useState("7"), [price, setPrice] = useState("1.8"), [rt, setRt] = useState(false), [ppl, setPpl] = useState("1");
  const r = fuelCost((Number(dist) || 0) * (rt ? 2 : 1), Number(eco) || 0, u, Number(price) || 0), people = Math.max(1, Math.round(Number(ppl) || 1));
  const du = u === "mpg" ? "miles" : "km", fu = u === "mpg" ? "gallons" : "litres";
  return (
    <div className="space-y-5">
      <Segmented label="Fuel economy unit" value={u} onChange={setU} options={[["l100", "L/100 km"], ["kml", "km/L"], ["mpg", "MPG (US)"]]} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Distance" type="number" suffix={du} value={dist} onChange={(e) => setDist(e.target.value)} />
        <Input label="Fuel economy" type="number" suffix={u === "l100" ? "L/100km" : u === "kml" ? "km/L" : "mpg"} value={eco} onChange={(e) => setEco(e.target.value)} />
        <Input label={`Fuel price per ${u === "mpg" ? "gallon" : "litre"}`} type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
        <Input label="Split between" type="number" suffix="people" value={ppl} onChange={(e) => setPpl(e.target.value)} />
      </div>
      <Switch checked={rt} onChange={setRt}>Round trip</Switch>
      {Number(eco) > 0 ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Trip cost" value={money(r.cost)} strong />
          <Stat label="Per person" value={money(r.cost / people)} />
          <Stat label="Fuel needed" value={`${fmt(r.fuel, 1)} ${fu}`} />
        </div>
      ) : <p role="alert" className="text-sm text-rose-700">Enter your car’s fuel economy.</p>}
    </div>
  );
}
