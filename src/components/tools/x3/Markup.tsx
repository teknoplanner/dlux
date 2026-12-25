"use client";
import React, { useState } from "react";
import { Input, Segmented, Stat } from "@/components/ui/form";
import { margin } from "@/lib/tools/calc3";
import { fmt, money } from "@/lib/tools/client";
import { MAX, num, problem } from "@/lib/tools/x3";
import { Answer, H, Note, Problem, Table, useFields } from "./shared";

const STEPS = [10, 15, 20, 25, 30, 40, 50, 75, 100, 150, 200, 300];
export default function Markup() {
  const [mode, setMode] = useState<"price" | "cost" | "margin">("price"), [v, f] = useFields({ cost: "40", markup: "50", price: "60", margin: "33.3333" });
  const m = mode === "margin" ? num(v.margin) / (1 - num(v.margin) / 100) : num(v.markup), cost = mode === "cost" ? num(v.price) / (1 + m / 100) : num(v.cost), price = cost * (1 + m / 100), r = margin(cost, price);
  const bad = problem([...(mode === "cost" ? [["Selling price", v.price, 0.0001, MAX] as [string, string, number, number]] : [["Cost", v.cost, 0.0001, MAX] as [string, string, number, number]]), mode === "margin" ? ["Margin", v.margin, 0, 99.99] : ["Markup", v.markup, 0, 100000]]);
  return (
    <div className="space-y-6">
      <Segmented label="Work out" value={mode} onChange={setMode} options={[["price", "Price"], ["cost", "Cost"], ["margin", "Markup"]]} />
      <div className="grid gap-4 sm:grid-cols-2">
        {mode === "cost" ? <Input label="Selling price" {...f("price")} /> : <Input label="Cost" {...f("cost")} />}
        {mode === "margin" ? <Input label="Margin" suffix="%" {...f("margin")} /> : <Input label="Markup" suffix="%" {...f("markup")} />}
      </div>
      {bad ? <Problem msg={bad} /> : (
        <>
          <Answer label={mode === "price" ? "Selling price" : mode === "cost" ? "Highest cost you can pay" : "Markup you need"} value={mode === "price" ? money(price) : mode === "cost" ? money(cost) : `${fmt(m)}%`}>
            <p>{mode === "price" ? `${money(cost)} plus ${fmt(m)}% of ${money(cost)}.` : mode === "cost" ? `${money(price)} ÷ ${fmt(1 + m / 100, 4)}.` : `A ${fmt(r.marginPct)}% margin sells a ${money(cost)} item for ${money(price)}.`}</p>
          </Answer>
          <div className="space-y-3 text-sm text-slate-700">
            <div className="flex h-10 overflow-hidden rounded-lg text-xs font-semibold text-white" aria-hidden><span className="flex items-center justify-center bg-slate-600" style={{ width: `${(cost / price) * 100}%` }}>{cost / price > 0.15 && "Cost"}</span><span className="flex items-center justify-center bg-emerald-700" style={{ width: `${(1 - cost / price) * 100}%` }}>{r.marginPct > 15 && "Profit"}</span></div>
            <p>The profit of <b className="text-slate-900">{money(r.profit)}</b> is {fmt(m)}% of the cost (markup) and {fmt(r.marginPct)}% of the price (margin).</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3"><Stat label="Profit per item" value={money(r.profit)} /><Stat label="Markup" value={`${fmt(m)}%`} /><Stat label="Margin" value={`${fmt(r.marginPct)}%`} /></div>
          <div className="space-y-2">
            <H>Markup and margin at a cost of {money(cost)}</H>
            <Table label="Markup to margin table" head={["Markup", "Margin", "Price", "Profit"]} mark={STEPS.findIndex((x) => Math.abs(x - m) < 0.005)} rows={STEPS.map((x) => [`${x}%`, `${fmt((x / (100 + x)) * 100, 1)}%`, money(cost * (1 + x / 100)), money((cost * x) / 100)])} />
          </div>
          <Note>Prices are before sales tax or VAT. Remember costs such as shipping, card fees and returns when you set the cost.</Note>
        </>
      )}
    </div>
  );
}
