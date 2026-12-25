"use client";
import React from "react";
import { Plus } from "lucide-react";
import { Button, Input } from "@/components/ui/form";
import { fmt } from "@/lib/tools/client";
import { MAX, num, problem, type Rule } from "@/lib/tools/x3";
import { Answer, LineChart, Note, Parts, Problem, RemoveButton, cash, isRows, useSaved, type NamedAmount } from "./shared";

type State = { assets: NamedAmount[]; debts: NamedAmount[]; log: { date: string; value: number }[] };
const row = (name: string, amount: string) => ({ name, amount });
const START: State = { assets: [row("Bank accounts", "8000"), row("Investments", "15000"), row("Retirement", "42000"), row("Home", "310000"), row("Car", "11000")], debts: [row("Mortgage", "228000"), row("Car loan", "6500"), row("Credit cards", "1200"), row("Student loan", "9000")], log: [] };
const ok = (s: State) => isRows(s.assets) && isRows(s.debts) && Array.isArray(s.log) && s.log.every((l) => l && typeof l.date === "string" && Number.isFinite(l.value));

export default function NetWorth() {
  const [v, setV] = useSaved("net-worth", START, ok);
  const sum = (r: NamedAmount[]) => r.reduce((s, x) => s + num(x.amount), 0), own = sum(v.assets), owe = sum(v.debts), net = own - owe, max = Math.max(own, owe) || 1;
  const bad = problem([...v.assets, ...v.debts].map((x, i): Rule => [x.name || `Row ${i + 1}`, x.amount, 0, MAX]));
  const list = (key: "assets" | "debts", title: string, total: number) => (
    <section aria-label={title} className="min-w-0 space-y-3 rounded-2xl border border-slate-200 p-3 sm:p-4">
      <div className="flex items-baseline justify-between gap-2"><h2 className="font-display text-lg font-bold text-slate-900">{title}</h2>{!bad && <b className="tabular-nums text-slate-900">{cash(total)}</b>}</div>
      <ul className="space-y-2">
        {v[key].map((x, i) => (
          <li key={i} className="grid grid-cols-[minmax(0,1fr)_6.5rem_2.25rem] gap-1.5 [&_input]:px-2.5 sm:grid-cols-[minmax(0,1fr)_9rem_2.25rem]">
            <Input aria-label={`${title}, name ${i + 1}`} placeholder="Name" value={x.name} onChange={(e) => setV({ ...v, [key]: v[key].map((y, j) => (j === i ? { ...y, name: e.target.value } : y)) })} />
            <Input aria-label={`${title}, amount ${i + 1}`} type="number" step="any" placeholder="0" value={x.amount} onChange={(e) => setV({ ...v, [key]: v[key].map((y, j) => (j === i ? { ...y, amount: e.target.value } : y)) })} />
            <RemoveButton label={`Remove ${x.name || `row ${i + 1}`}`} onClick={() => setV({ ...v, [key]: v[key].filter((_, j) => j !== i) })} />
          </li>
        ))}
      </ul>
      <Button variant="secondary" className="w-full" onClick={() => setV({ ...v, [key]: [...v[key], row("", "")] })}><Plus className="h-4 w-4" aria-hidden />Add {key === "assets" ? "asset" : "debt"}</Button>
    </section>
  );
  const save = () => { const d = new Date(), date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; setV({ ...v, log: [...v.log.filter((l) => l.date !== date), { date, value: net }].sort((a, b) => a.date.localeCompare(b.date)) }); };
  return (
    <div className="space-y-6">
      {bad ? <Problem msg={bad} /> : (
        <>
          <Answer label="Your net worth" value={cash(net)}><p>{cash(own)} in assets minus {cash(owe)} in debts.{own > 0 && owe > 0 && ` Debts equal ${fmt((owe / own) * 100, 1)}% of your assets.`}{net < 0 && " A negative figure is common early on, for example with student loans or a new mortgage."}</p></Answer>
          <div className="space-y-2" aria-hidden>
            {([["Assets", own, "bg-emerald-700"], ["Debts", owe, "bg-amber-500"]] as const).map(([k, n, c]) => <div key={k} className="grid grid-cols-[3.5rem_1fr] items-center gap-2 text-sm text-slate-700"><span>{k}</span><span className="h-6 rounded-md bg-slate-100"><span className={`block h-full rounded-md ${c}`} style={{ width: `${(n / max) * 100}%` }} /></span></div>)}
          </div>
        </>
      )}
      <div className="grid gap-5 md:grid-cols-2">{list("assets", "What you own", own)}{list("debts", "What you owe", owe)}</div>
      {!bad && (
        <>
          <Parts label="What your assets are made of" parts={[...v.assets.filter((x) => num(x.amount) > 0)].sort((a, b) => num(b.amount) - num(a.amount)).reduce<[string, number][]>((o, x, i) => { if (i < 4) o.push([x.name || `Asset ${i + 1}`, num(x.amount)]); else if (i === 4) o.push(["Everything else", num(x.amount)]); else o[4][1] += num(x.amount); return o; }, [])} />
          {v.log.length > 1 && <LineChart label="Net worth over time" x={(i) => v.log[i].date} series={[{ name: "Net worth", values: v.log.map((l) => l.value) }]} />}
          {v.log.length === 1 && <p role="status" className="text-sm text-slate-700">Saved {cash(v.log[0].value)} on {v.log[0].date}. Come back in a month and save again to see a chart.</p>}
        </>
      )}
      <div className="flex flex-wrap gap-2">
        <Button onClick={save} disabled={!!bad}>Record today&apos;s total</Button>
        <Button variant="secondary" onClick={() => { if (confirm("Clear all rows and the saved history?")) setV({ assets: [row("", "")], debts: [row("", "")], log: [] }); }}>Start empty</Button>
      </div>
      <Note>Everything is saved in this browser only and is not sent anywhere. It will be gone if you clear your browsing data.</Note>
    </div>
  );
}
