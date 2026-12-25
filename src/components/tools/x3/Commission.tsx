"use client";
import React, { useState } from "react";
import { Plus } from "lucide-react";
import { Button, Input, Segmented, Stat } from "@/components/ui/form";
import { fmt } from "@/lib/tools/client";
import { MAX, commission, num, problem, type Rule } from "@/lib/tools/x3";
import { Answer, H, Note, Problem, RemoveButton, Table, cash, useFields } from "./shared";

export default function Commission() {
  const [kind, setKind] = useState<"flat" | "tiered">("flat"), [how, setHow] = useState<"slice" | "whole">("slice"), [v, f] = useFields({ sales: "32000", rate: "6", base: "1500" });
  const [tiers, setTiers] = useState([{ from: "0", rate: "5" }, { from: "10000", rate: "7" }, { from: "25000", rate: "10" }]);
  const flat = kind === "flat", used = flat ? [{ from: 0, rate: num(v.rate) }] : tiers.map((t) => ({ from: num(t.from), rate: num(t.rate) }));
  const bad = problem([["Sales", v.sales, 0, MAX], ["Base pay", v.base, 0, MAX], ...(flat ? [["Commission rate", v.rate, 0, 100] as Rule] : tiers.flatMap((t, i): Rule[] => [[`Tier ${i + 1} start`, t.from, 0, MAX], [`Tier ${i + 1} rate`, t.rate, 0, 100]]))])
    || (new Set(used.map((t) => t.from)).size < used.length ? "Two tiers start at the same amount. Give each tier its own start." : "");
  const sales = num(v.sales), base = num(v.base), r = commission(sales, used, how);
  const set = (i: number, p: Partial<(typeof tiers)[number]>) => setTiers(tiers.map((t, j) => (j === i ? { ...t, ...p } : t)));
  return (
    <div className="space-y-6">
      <Segmented label="Commission plan" value={kind} onChange={setKind} options={[["flat", "One flat rate"], ["tiered", "Tiered rates"]]} />
      <div className={`grid gap-4 ${flat ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        <Input label="Sales" {...f("sales")} />
        {flat && <Input label="Commission rate" suffix="%" {...f("rate")} />}
        <Input label="Base pay" hint="optional" {...f("base")} />
      </div>
      {!flat && (
        <div className="space-y-4">
          <div className="grid grid-cols-[minmax(0,1fr)_7rem_2.75rem] gap-2 text-sm font-semibold text-slate-800" aria-hidden><span>Sales above</span><span>Rate</span></div>
          <div className="!mt-1.5 space-y-2">
            {tiers.map((t, i) => (
              <div key={i} className="grid grid-cols-[minmax(0,1fr)_7rem_2.75rem] gap-2">
                <Input aria-label={`Tier ${i + 1} starts above`} type="number" step="any" value={t.from} onChange={(e) => set(i, { from: e.target.value })} />
                <Input aria-label={`Tier ${i + 1} rate`} type="number" step="any" suffix="%" value={t.rate} onChange={(e) => set(i, { rate: e.target.value })} />
                <RemoveButton label={`Remove tier ${i + 1}`} disabled={tiers.length < 2} onClick={() => setTiers(tiers.filter((_, j) => j !== i))} />
              </div>
            ))}
          </div>
          <Button variant="secondary" disabled={tiers.length >= 10} onClick={() => setTiers([...tiers, { from: String(Math.max(...tiers.map((t) => num(t.from) || 0)) + 10000), rate: tiers[tiers.length - 1].rate }])}><Plus className="h-4 w-4" aria-hidden />Add tier</Button>
          <Segmented label="How the tiers apply" value={how} onChange={setHow} options={[["slice", "Each rate on its slice"], ["whole", "Top rate on all sales"]]} />
        </div>
      )}
      {bad ? <Problem msg={bad} /> : (
        <>
          <Answer label="Commission" value={cash(r.total)}><p>{base ? `With base pay of ${cash(base)} you earn ${cash(base + r.total)} in total.` : "Before tax."}</p></Answer>
          <div className="grid gap-3 sm:grid-cols-2">
            <Stat label="Total pay" value={cash(base + r.total)} />
            <Stat label="Commission as a share of sales" value={sales ? `${fmt((r.total / sales) * 100)}%` : "–"} />
          </div>
          {!flat && r.parts.length > 0 && <div className="space-y-2"><H>How it adds up</H><Table label="Commission per tier" head={["Part of sales", "Amount", "Rate", "Commission"]} minWidth={440} rows={r.parts.map((p) => [`${cash(p.from)} to ${cash(p.to)}`, cash(p.amount), `${fmt(p.rate)}%`, cash((p.amount * p.rate) / 100)])} /></div>}
          {!flat && !r.parts.length && <p className="text-sm text-slate-700">Sales are below the first tier, so there is no commission yet.</p>}
          <Note>Before tax. Check your contract for caps, returns, split deals and advances, which this page does not include.</Note>
        </>
      )}
    </div>
  );
}
