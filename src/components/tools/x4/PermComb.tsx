"use client";
import React, { useState } from "react";
import { CopyButton, Input, Segmented } from "@/components/ui/form";
import { comb, combRep, group, listChoices, nice, perm, permRep, sup, wholeNumber } from "@/lib/tools/x4";
import { Answer, Err, H, Note, Steps, Table, td } from "./shared";

const short = (v: bigint) => { const s = v.toString(); return s.length <= 21 ? group(v) : `${s[0]}.${s.slice(1, 5)} × 10${sup(s.length - 1)}`; };

export default function PermComb() {
  const [ns, setN] = useState("10"), [rs, setR] = useState("3"), [order, setOrder] = useState<"no" | "yes">("no"), [rep, setRep] = useState<"no" | "yes">("no");
  const n = wholeNumber(ns), r = wholeNumber(rs), ok = n <= 1000 && r <= 1000, o = order === "yes", p = rep === "yes";
  const all = ok ? ([["Combinations", "Order ignored, no repeats", "nCr = n! ÷ (r! (n − r)!)", comb(n, r), false, false], ["Permutations", "Order counts, no repeats", "nPr = n! ÷ (n − r)!", perm(n, r), true, false], ["Combinations with repetition", "Order ignored, repeats allowed", "(n + r − 1)! ÷ (r! (n − 1)!)", combRep(n, r), false, true], ["Permutations with repetition", "Order counts, repeats allowed", "nʳ", permRep(n, r), true, true]] as const) : null;
  const cur = all?.find((x) => x[4] === o && x[5] === p), list = ok && n <= 26 && r > 0 && r <= 6 ? listChoices(n, r, o, p) : [], big = cur ? cur[3].toString() : "";
  const chain = (from: number, k: number) => (k <= 8 ? Array.from({ length: k }, (_, i) => from - i).join(" × ") || "1" : `${from} × ${from - 1} × … × ${from - k + 1}`);
  const work = !ok ? [] : p && o ? [`There are ${n} choices for each of the ${r} places.`, `${n}${sup(r)} = ${short(cur![3])}`] : p ? [`Picking ${r} from ${n} with repeats is the same count as picking ${r} from ${n + r - 1} without.`, `C(${n + r - 1}, ${r}) = ${short(cur![3])}`] : r > n ? [`You cannot pick ${r} different items from ${n}, so the count is 0.`] : [`Count the ordered picks: ${chain(n, r)} = ${short(perm(n, r))}`, ...(o ? [] : [`Each group of ${r} was counted in ${r}! = ${short(perm(r, r))} orders, so divide: ${short(perm(n, r))} ÷ ${short(perm(r, r))} = ${short(cur![3])}`])];
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <Input label="Items to choose from (n)" type="number" min={0} max={1000} value={ns} onChange={(e) => setN(e.target.value)} />
        <Input label="How many you pick (r)" type="number" min={0} max={1000} value={rs} onChange={(e) => setR(e.target.value)} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Segmented label="Does the order matter?" value={order} onChange={setOrder} options={[["no", "No"], ["yes", "Yes"]]} />
        <Segmented label="Can an item be picked twice?" value={rep} onChange={setRep} options={[["no", "No"], ["yes", "Yes"]]} />
      </div>
      {!cur || !all ? <Err>Enter whole numbers from 0 to 1000 for n and r.</Err> : <>
        <Answer label={cur[0]} sub={cur[3] > 0n && Number(cur[3]) < 1e300 ? `One specific result has a 1 in ${short(cur[3])} chance.` : undefined}>{short(cur[3])}</Answer>
        {big.length > 21 && <div className="space-y-2"><p className="text-sm text-slate-600">All {nice(big.length)} digits:</p><p className="max-h-40 overflow-y-auto break-all rounded-xl bg-slate-50 p-3 font-mono text-sm text-slate-800" tabIndex={0}>{big}</p><CopyButton text={big} label="Copy digits" /></div>}
        <Steps items={work} />
        {list.length > 0 && <div><H>{cur[3] > 60n ? "The first 60 results" : "Every result"}, with items named A, B, C…</H><ul className="mt-3 flex flex-wrap gap-1.5">{list.map((x) => <li key={x} className="rounded-lg bg-slate-100 px-2 py-1 font-mono text-sm text-slate-800">{x}</li>)}</ul></div>}
        <Table label="All four ways to count" head={["Type", "Count", "Formula"]}>{all.map((x) => <tr key={x[0]} className={x === cur ? "bg-emerald-50" : ""}><td className={td}><strong className="font-semibold">{x[0]}</strong><br /><span className="text-slate-600">{x[1]}</span></td><td className={`${td} whitespace-nowrap font-semibold`}>{short(x[3])}</td><td className={`${td} whitespace-nowrap`}>{x[2]}</td></tr>)}</Table>
        <Note>Lottery numbers are combinations. A race podium is a permutation. A PIN is a permutation with repetition.</Note>
      </>}
    </div>
  );
}
