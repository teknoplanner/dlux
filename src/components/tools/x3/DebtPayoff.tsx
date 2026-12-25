"use client";
import React, { useState } from "react";
import { Plus } from "lucide-react";
import { Button, Input } from "@/components/ui/form";
import { MAX, debtPlan, minimumsOnly, num, problem, type Rule } from "@/lib/tools/x3";
import { Answer, H, LineChart, Note, Problem, RemoveButton, Table, cash, span } from "./shared";

type Row = { name: string; balance: string; apr: string; min: string };
export default function DebtPayoff() {
  const [rows, setRows] = useState<Row[]>([{ name: "Store card", balance: "900", apr: "18", min: "40" }, { name: "Credit card", balance: "5200", apr: "24", min: "130" }, { name: "Car loan", balance: "8500", apr: "7", min: "260" }]), [extra, setExtra] = useState("200");
  const set = (i: number, k: keyof Row, v: string) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const name = (i: number) => rows[i].name.trim() || `Debt ${i + 1}`;
  const debts = rows.map((r) => ({ balance: num(r.balance), apr: num(r.apr), min: num(r.min) }));
  let bad = problem([...rows.flatMap((r, i): Rule[] => [[`${name(i)} balance`, r.balance, 0, MAX], [`${name(i)} rate`, r.apr, 0, 200], [`${name(i)} minimum payment`, r.min, 0, MAX]]), ["Extra each month", extra, 0, MAX]]);
  if (!bad && !debts.some((d) => d.balance > 0)) bad = "Enter at least one balance above 0.";
  const s = bad ? null : debtPlan(debts, num(extra), "snowball"), a = bad ? null : debtPlan(debts, num(extra), "avalanche"), m = bad ? null : minimumsOnly(debts);
  if (s && a && (!Number.isFinite(s.months) || !Number.isFinite(a.months))) bad = "At this pace the debts take over 100 years or never clear, because interest eats the payments. Raise the extra amount.";
  const n = s && a ? Math.max(s.months, a.months) : 0, step = Math.max(1, Math.ceil(n / 60)), pts = Array.from({ length: Math.ceil(n / step) + 1 }, (_, i) => Math.min(n, i * step));
  const saves = s && a ? s.interest - a.interest : 0, first = (p: NonNullable<typeof s>) => p.order.find((i) => debts[i].balance > 0)!;
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        {rows.map((r, i) => (
          <fieldset key={i} className="grid grid-cols-2 items-end gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-[minmax(0,1.4fr)_1fr_6.5rem_1fr_2.75rem]">
            <legend className="sr-only">{name(i)}</legend>
            <div className="col-span-2 flex items-end gap-2 sm:col-span-1">
              <Input className="min-w-0 flex-1" label="Debt" value={r.name} onChange={(e) => set(i, "name", e.target.value)} />
              <span className="sm:hidden"><RemoveButton label={`Remove ${name(i)}`} disabled={rows.length < 2} onClick={() => setRows(rows.filter((_, j) => j !== i))} /></span>
            </div>
            <Input className="col-span-2 sm:col-span-1" label="Balance" type="number" step="any" value={r.balance} onChange={(e) => set(i, "balance", e.target.value)} />
            <Input label="APR" type="number" step="any" suffix="%" value={r.apr} onChange={(e) => set(i, "apr", e.target.value)} />
            <Input label="Min. payment" type="number" step="any" value={r.min} onChange={(e) => set(i, "min", e.target.value)} />
            <span className="hidden sm:block"><RemoveButton label={`Remove ${name(i)}`} disabled={rows.length < 2} onClick={() => setRows(rows.filter((_, j) => j !== i))} /></span>
          </fieldset>
        ))}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Button variant="secondary" disabled={rows.length >= 15} onClick={() => setRows([...rows, { name: "", balance: "", apr: "", min: "" }])}><Plus className="h-4 w-4" aria-hidden />Add debt</Button>
          <Input className="w-full sm:w-64" label="Extra each month" hint="on top of minimums" type="number" step="any" value={extra} onChange={(e) => setExtra(e.target.value)} />
        </div>
      </div>
      {bad || !s || !a || !m ? <Problem msg={bad} /> : (
        <>
          <Answer label={saves > 0.005 ? "Avalanche is cheapest: debt-free in" : "Debt-free in"} value={span(a.months)}>
            <p>{saves > 0.005 ? `It costs ${cash(saves)} less interest than snowball.` : "Both methods cost the same here."} Snowball clears {name(first(s))} first, in month {s.cleared[first(s)]}. Avalanche clears {name(first(a))} first, in month {a.cleared[first(a)]}.</p>
          </Answer>
          <Table label="Payoff methods compared" head={["Method", "Debt-free in", "Interest"]} mark={saves > 0.005 ? 1 : undefined} rows={[
            ["Snowball (smallest balance first)", span(s.months), cash(s.interest)],
            ["Avalanche (highest rate first)", span(a.months), cash(a.interest)],
            ["Minimum payments only", Number.isFinite(m.months) ? span(m.months) : "Never", Number.isFinite(m.interest) && Number.isFinite(m.months) ? cash(m.interest) : "–"],
          ]} />
          <LineChart label="Total debt left" x={(i) => `Month ${pts[i]}`} series={[{ name: "Avalanche", values: pts.map((k) => a.balances[k] ?? 0) }, { name: "Snowball", values: pts.map((k) => s.balances[k] ?? 0), dash: true }]} />
          <div className="space-y-2">
            <H>When each debt is gone</H>
            <Table label="Payoff month per debt" head={["Debt", "Snowball", "Avalanche"]} rows={rows.map((_, i) => i).filter((i) => debts[i].balance > 0).map((i) => [name(i), `Month ${s.cleared[i]}`, `Month ${a.cleared[i]}`])} />
          </div>
          <Note>You pay the same total every month in both methods. When one debt clears, its payment moves to the next. Assumes fixed rates, no new charges and no late fees. Estimate only, not advice.</Note>
        </>
      )}
    </div>
  );
}
