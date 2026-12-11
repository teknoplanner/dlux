"use client";
import React, { useState } from "react";
import { Input, Segmented, Stat } from "@/components/ui/form";
import { margin, priceForMargin } from "@/lib/tools/calc3";
import { fmt, money } from "@/lib/tools/client";

export default function ProfitMargin() {
  const [mode, setMode] = useState<"price" | "target">("price"), [cost, setCost] = useState("60"), [price, setPrice] = useState("100"), [target, setTarget] = useState("40");
  const c = Number(cost) || 0, t = Number(target) || 0, p = mode === "price" ? Number(price) || 0 : t < 100 ? priceForMargin(c, t) : NaN, r = margin(c, p);
  return (
    <div className="space-y-5">
      <Segmented label="I know" value={mode} onChange={setMode} options={[["price", "Cost and selling price"], ["target", "Cost and target margin"]]} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Cost" type="number" value={cost} onChange={(e) => setCost(e.target.value)} />
        {mode === "price"
          ? <Input label="Selling price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
          : <Input label="Target margin" type="number" suffix="%" value={target} onChange={(e) => setTarget(e.target.value)} />}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {mode === "target" && <Stat label="Selling price" value={money(p)} strong />}
        <Stat label="Profit" value={money(r.profit)} strong={mode === "price"} />
        <Stat label="Margin" value={`${fmt(r.marginPct)}%`} />
        <Stat label="Markup" value={`${fmt(r.markupPct)}%`} />
      </div>
      {mode === "target" && t >= 100 && <p role="alert" className="text-sm text-rose-700">A margin must be below 100%.</p>}
    </div>
  );
}
