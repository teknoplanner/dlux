"use client";
import React, { useState } from "react";
import { Input, Stat } from "@/components/ui/form";
import { discount } from "@/lib/tools/calc2";
import { fmt, money } from "@/lib/tools/client";

export default function DiscountCalculator() {
  const [price, setPrice] = useState("80"), [pct, setPct] = useState("25"), [extra, setExtra] = useState("");
  const r = discount(Number(price) || 0, Number(pct) || 0, Number(extra) || 0);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label="Original price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
        <Input label="Discount" type="number" suffix="%" value={pct} onChange={(e) => setPct(e.target.value)} />
        <Input label="Extra discount" hint="optional" type="number" suffix="%" value={extra} onChange={(e) => setExtra(e.target.value)} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="You pay" value={money(r.final)} strong />
        <Stat label="You save" value={money(r.saved)} />
        <Stat label="Total discount" value={`${fmt(r.effectivePct)}%`} />
      </div>
    </div>
  );
}
