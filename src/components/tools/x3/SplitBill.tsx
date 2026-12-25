"use client";
import React, { useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { Button, CopyButton, Input, Select } from "@/components/ui/form";
import { money } from "@/lib/tools/client";
import { MAX, balances, num, problem, settle, type Rule } from "@/lib/tools/x3";
import { H, Note, Problem, RemoveButton, Table } from "./shared";

type Item = { desc: string; amount: string; by: number; for: number[] };
export default function SplitBill() {
  const [people, setPeople] = useState(["Ana", "Ben", "Chris"]), [tip, setTip] = useState("0");
  const [items, setItems] = useState<Item[]>([{ desc: "Dinner", amount: "90", by: 0, for: [0, 1, 2] }, { desc: "Taxi", amount: "24", by: 1, for: [0, 1, 2] }, { desc: "Concert tickets", amount: "36", by: 0, for: [1, 2] }]);
  const name = (i: number) => people[i].trim() || `Person ${i + 1}`;
  const set = (i: number, p: Partial<Item>) => setItems(items.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const removePerson = (i: number) => { const shift = (k: number) => (k > i ? k - 1 : k); setPeople(people.filter((_, j) => j !== i)); setItems(items.map((x) => ({ ...x, by: x.by === i ? 0 : shift(x.by), for: x.for.filter((k) => k !== i).map(shift) }))); };
  const empty = items.findIndex((x) => num(x.amount) > 0 && !x.for.length);
  const bad = problem([...items.map((x, i): Rule => [x.desc || `Item ${i + 1}`, x.amount, 0, MAX / 100]), ["Tax and tip", tip, 0, 100]]) || (empty >= 0 ? `Choose who shares ${items[empty].desc || `item ${empty + 1}`}.` : "");
  const b = bad ? null : balances(people.length, items.map((x) => ({ cents: Math.round(num(x.amount) * (1 + num(tip) / 100) * 100), by: x.by, for: x.for }))), pays = b ? settle(b.net) : [], m = (c: number) => money(c / 100);
  const text = pays.map((p) => `${name(p.from)} pays ${name(p.to)} ${m(p.cents)}`).join("\n");
  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <H>People</H>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {people.map((p, i) => <div key={i} className="flex gap-1"><Input className="min-w-0 flex-1" aria-label={`Person ${i + 1}`} placeholder={`Person ${i + 1}`} maxLength={30} value={p} onChange={(e) => setPeople(people.map((x, j) => (j === i ? e.target.value : x)))} /><RemoveButton label={`Remove ${name(i)}`} disabled={people.length < 3} onClick={() => removePerson(i)} /></div>)}
        </div>
        <Button variant="secondary" disabled={people.length >= 12} onClick={() => { setItems(items.map((x) => (x.for.length === people.length ? { ...x, for: [...x.for, people.length] } : x))); setPeople([...people, ""]); }}><Plus className="h-4 w-4" aria-hidden />{people.length >= 12 ? "12 people is the limit" : "Add person"}</Button>
      </section>
      <section className="space-y-3">
        <H>What was paid</H>
        {items.map((x, i) => (
          <fieldset key={i} className="space-y-3 rounded-xl border border-slate-200 p-3">
            <legend className="sr-only">{x.desc || `Item ${i + 1}`}</legend>
            <div className="grid grid-cols-2 items-end gap-3 sm:grid-cols-[minmax(0,1.5fr)_1fr_1fr_2.75rem]">
              <div className="col-span-2 flex items-end gap-1 sm:col-span-1"><Input className="min-w-0 flex-1" label="Item" value={x.desc} onChange={(e) => set(i, { desc: e.target.value })} /><span className="sm:hidden"><RemoveButton label={`Remove ${x.desc || `item ${i + 1}`}`} disabled={items.length < 2} onClick={() => setItems(items.filter((_, j) => j !== i))} /></span></div>
              <Input label="Amount" type="number" step="any" value={x.amount} onChange={(e) => set(i, { amount: e.target.value })} />
              <Select className="min-w-0 [&_button>span:first-child]:truncate" label="Paid by" value={x.by} onChange={(by) => set(i, { by })} options={people.map((_, k) => [k, name(k)] as const)} />
              <span className="hidden sm:block"><RemoveButton label={`Remove ${x.desc || `item ${i + 1}`}`} disabled={items.length < 2} onClick={() => setItems(items.filter((_, j) => j !== i))} /></span>
            </div>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`Who shares ${x.desc || `item ${i + 1}`}`}>
              <span className="w-full text-sm text-slate-600 sm:w-auto">Shared by</span>
              {people.map((_, k) => { const on = x.for.includes(k); return <button key={k} type="button" aria-pressed={on} onClick={() => set(i, { for: on ? x.for.filter((q) => q !== k) : [...x.for, k].sort((p, q) => p - q) })} className={`min-h-[44px] max-w-full truncate rounded-full border px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 ${on ? "border-emerald-700 bg-emerald-700 text-white" : "border-slate-300 bg-white text-slate-600 hover:border-slate-400"}`}>{name(k)}</button>; })}
            </div>
          </fieldset>
        ))}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Button variant="secondary" onClick={() => setItems([...items, { desc: "", amount: "", by: 0, for: people.map((_, k) => k) }])}><Plus className="h-4 w-4" aria-hidden />Add item</Button>
          <Input className="w-full sm:w-64" label="Tax and tip on top" hint="all items" type="number" step="any" suffix="%" value={tip} onChange={(e) => setTip(e.target.value)} />
        </div>
      </section>
      {!b ? <Problem msg={bad} /> : (
        <>
          <div aria-live="polite" className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:p-6">
            <p className="text-sm font-semibold text-emerald-900">{pays.length ? `Settle up with ${pays.length} ${pays.length === 1 ? "payment" : "payments"}` : "Settle up"}</p>
            {pays.length ? <ul className="space-y-3">{pays.map((p, i) => <li key={i} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-emerald-200 [&:not(:first-child)]:border-t [&:not(:first-child)]:pt-3"><span className="flex min-w-0 flex-wrap items-center gap-2 text-lg font-semibold text-slate-900"><span className="break-all">{name(p.from)}</span><ArrowRight className="h-5 w-5 shrink-0 text-emerald-700" aria-label="pays" /><span className="break-all">{name(p.to)}</span></span><span className="font-display text-3xl font-bold tabular-nums text-emerald-900">{m(p.cents)}</span></li>)}</ul> : <p className="font-display text-3xl font-bold text-emerald-900">Nobody owes anything</p>}
          </div>
          <CopyButton text={text} label="Copy the list" />
          <Table label="Each person's total" head={["Person", "Paid", "Share", "Balance"]} rows={people.map((_, i) => [name(i), m(b.paid[i]), m(b.share[i]), `${b.net[i] > 0 ? "+" : ""}${m(b.net[i])}`])} />
          <Note>Plus means the person gets money back. When an amount does not divide evenly, the odd cents go to different people in turn. Names and amounts stay on this page and are gone when you close it.</Note>
        </>
      )}
    </div>
  );
}
