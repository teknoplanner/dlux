"use client";
import React from "react";
import { Plus } from "lucide-react";
import { Button, Input } from "@/components/ui/form";
import { fmt } from "@/lib/tools/client";
import { MAX, num, problem, type Rule } from "@/lib/tools/x3";
import { Answer, Note, Problem, RemoveButton, cash, isRows, useSaved, type NamedAmount } from "./shared";

type Group = { share: string; items: NamedAmount[] };
type State = { income: string; groups: Group[] };
const NAMES = ["Needs", "Wants", "Savings and debt"], BARS = ["bg-emerald-700", "bg-amber-500", "bg-slate-600"];
const item = (name: string, amount: string) => ({ name, amount });
const START: State = { income: "3500", groups: [{ share: "50", items: [item("Rent", "1100"), item("Groceries", "350"), item("Transport", "160"), item("Utilities", "140")] }, { share: "30", items: [item("Eating out", "220"), item("Subscriptions", "45"), item("Hobbies", "150")] }, { share: "20", items: [item("Emergency fund", "400"), item("Extra payments", "150")] }] };
const ok = (s: State) => typeof s.income === "string" && Array.isArray(s.groups) && s.groups.length === 3 && s.groups.every((g) => g && typeof g.share === "string" && isRows(g.items));

export default function Budget() {
  const [v, setV] = useSaved("budget-planner", START, ok);
  const group = (i: number, p: Partial<Group>) => setV({ ...v, groups: v.groups.map((g, j) => (j === i ? { ...g, ...p } : g)) });
  const bad = problem([["Monthly income", v.income, 0.01, MAX], ...v.groups.flatMap((g, i): Rule[] => [[`${NAMES[i]} share`, g.share, 0, 100], ...g.items.map((x, k): Rule => [`${NAMES[i]}, ${x.name || `item ${k + 1}`}`, x.amount, 0, MAX])])]);
  const income = num(v.income), shares = v.groups.reduce((s, g) => s + num(g.share), 0), spent = v.groups.map((g) => g.items.reduce((s, x) => s + num(x.amount), 0)), left = income - spent.reduce((a, b) => a + b, 0);
  return (
    <div className="space-y-6">
      <Input label="Monthly income after tax" type="number" step="any" value={v.income} onChange={(e) => setV({ ...v, income: e.target.value })} />
      {bad ? <Problem msg={bad} /> : (
        <Answer label={left >= 0 ? "Left to plan" : "Over budget by"} value={cash(Math.abs(left))}>
          <p>{left > 0.005 ? "Give this money a job: add it to a goal, or keep it as a buffer." : left < -0.005 ? "Your items add up to more than your income. Trim the groups that are over their target first." : "Every bit of income has a job."}</p>
        </Answer>
      )}
      {Number.isFinite(shares) && Math.abs(shares - 100) > 0.01 && <Problem msg={`The three shares add up to ${fmt(shares)}%. Change them so they make 100%.`} />}
      <div className="space-y-5">
        {v.groups.map((g, i) => {
          const goal = (income * num(g.share)) / 100, used = spent[i], over = used > goal + 0.005;
          return (
            <section key={NAMES[i]} aria-label={NAMES[i]} className="min-w-0 space-y-3 rounded-2xl border border-slate-200 p-3 sm:p-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-slate-900">{NAMES[i]}</h2>
                <Input className="w-24" aria-label={`${NAMES[i]} share of income`} type="number" step="any" suffix="%" value={g.share} onChange={(e) => group(i, { share: e.target.value })} />
              </div>
              {!bad && (
                <div className="space-y-1.5 text-sm text-slate-700">
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-200" aria-hidden><div className={`h-full ${BARS[i]}`} style={{ width: `${goal ? Math.min(100, (used / goal) * 100) : used ? 100 : 0}%` }} /></div>
                  <p className="tabular-nums"><b className="text-slate-900">{cash(used)}</b> of {cash(goal)}</p>
                  <p className={over && i < 2 ? "font-semibold text-red-700" : ""}>{over ? `${cash(used - goal)} ${i < 2 ? "over" : "above target"}` : `${cash(goal - used)} ${i < 2 ? "free" : "short of target"}`}</p>
                </div>
              )}
              <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                {g.items.map((x, k) => (
                  <li key={k} className="grid grid-cols-[minmax(0,1fr)_6rem_2.25rem] gap-1.5 sm:grid-cols-[minmax(0,1fr)_8rem_2.75rem] [&_input]:px-2.5">
                    <Input aria-label={`${NAMES[i]} item ${k + 1} name`} placeholder="Item" value={x.name} onChange={(e) => group(i, { items: g.items.map((y, j) => (j === k ? { ...y, name: e.target.value } : y)) })} />
                    <Input aria-label={`${NAMES[i]} item ${k + 1} amount`} type="number" step="any" placeholder="0" value={x.amount} onChange={(e) => group(i, { items: g.items.map((y, j) => (j === k ? { ...y, amount: e.target.value } : y)) })} />
                    <RemoveButton label={`Remove ${x.name || `item ${k + 1}`}`} onClick={() => group(i, { items: g.items.filter((_, j) => j !== k) })} />
                  </li>
                ))}
              </ul>
              <Button variant="secondary" className="w-full sm:w-auto" onClick={() => group(i, { items: [...g.items, item("", "")] })}><Plus className="h-4 w-4" aria-hidden />Add item</Button>
            </section>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setV({ ...v, groups: v.groups.map((g, i) => ({ ...g, share: ["50", "30", "20"][i] })) })}>Reset shares to 50/30/20</Button>
        <Button variant="secondary" onClick={() => { if (confirm("Clear your income and all items?")) setV({ income: "", groups: ["50", "30", "20"].map((share) => ({ share, items: [item("", "")] })) }); }}>Start empty</Button>
      </div>
      <Note>Your budget is saved in this browser only. It is not sent anywhere, and it will be gone if you clear your browsing data.</Note>
    </div>
  );
}
