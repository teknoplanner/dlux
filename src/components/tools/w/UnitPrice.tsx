"use client";
import React, { useState } from "react";
import { Button, Input } from "@/components/ui/form";
import { unitPrice } from "@/lib/tools/calc4";
import { fmt, money } from "@/lib/tools/client";

type Item = { name: string; price: string; qty: string };

export default function UnitPrice() {
  const [items, setItems] = useState<Item[]>([{ name: "Small pack", price: "3.49", qty: "500" }, { name: "Big pack", price: "5.99", qty: "1000" }]);
  const set = (i: number, k: keyof Item, v: string) => setItems((x) => x.map((it, j) => (j === i ? { ...it, [k]: v } : it)));
  const per = items.map((it) => unitPrice(Number(it.price) || 0, Number(it.qty) || 0)), valid = per.filter(Number.isFinite), best = Math.min(...valid);
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-700">Use the same unit for every item (grams, ml, pieces, sheets).</p>
      {items.map((it, i) => (
        <div key={i} className={`grid gap-3 rounded-xl border p-3 sm:grid-cols-[1fr_8rem_8rem_auto] sm:items-end ${per[i] === best && valid.length > 1 ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-white"}`}>
          <Input label="Item" value={it.name} onChange={(e) => set(i, "name", e.target.value)} />
          <Input label="Price" type="number" step="0.01" value={it.price} onChange={(e) => set(i, "price", e.target.value)} />
          <Input label="Quantity" type="number" value={it.qty} onChange={(e) => set(i, "qty", e.target.value)} />
          <div className="min-h-[46px] text-sm sm:text-right">
            <p className="font-semibold text-slate-900">{Number.isFinite(per[i]) ? `${money(per[i] * 100)} per 100` : "–"}</p>
            <p className="text-slate-700">{per[i] === best && valid.length > 1 ? "Cheapest" : Number.isFinite(per[i]) && Number.isFinite(best) ? `${fmt((per[i] / best - 1) * 100, 0)}% more` : ""}</p>
          </div>
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setItems((x) => [...x, { name: `Item ${x.length + 1}`, price: "", qty: "" }])}>Add item</Button>
        <Button variant="secondary" onClick={() => setItems((x) => x.slice(0, -1))} disabled={items.length < 3}>Remove last</Button>
      </div>
    </div>
  );
}
