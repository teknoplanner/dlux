"use client";
import React, { useState } from "react";
import { Input } from "@/components/ui/form";
import { euclid, group, lcmAll, parseInts, primeFactors, showFactors, sup, wholeNumber } from "@/lib/tools/x4";
import { Answer, Err, Note, Steps, Table, td } from "./shared";

export default function GcfLcm() {
  const [s, setS] = useState("24, 36, 60");
  const raw = parseInts(s), ns = raw.map(wholeNumber), bad = raw.find((_, i) => !(ns[i] >= 1));
  const err = bad !== undefined ? `“${bad.slice(0, 24)}” is not a whole number from 1 to 9,007,199,254,740,991.` : ns.length < 2 ? "Enter at least two whole numbers, separated by commas or spaces." : ns.length > 12 ? "Use up to 12 numbers at a time." : "";
  if (err) return <Shell s={s} setS={setS}><Err>{err}</Err></Shell>;
  const F = ns.map((n) => new Map(primeFactors(n))), primes = [...new Set(F.flatMap((m) => [...m.keys()]))].sort((a, b) => a - b);
  let g = ns[0]; const eu = ns.slice(1).map((n) => { const e = euclid(g, n), from = g; g = e.gcd; return { ...e, a: from, b: n }; });
  const l = lcmAll(ns), pow = (f: typeof Math.min) => primes.map((p): [number, number] => [p, f(...F.map((m) => m.get(p) ?? 0))]).filter(([, e]) => e);
  return (
    <Shell s={s} setS={setS}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Answer label="Greatest common factor (GCF)" sub={g === 1 ? "These numbers share no factor except 1." : `The largest number that divides all ${ns.length}.`}>{group(g)}</Answer>
        <Answer label="Least common multiple (LCM)" sub={`The smallest number all ${ns.length} divide into.`}>{group(l)}</Answer>
      </div>
      <Steps title="By prime factors" items={[
        <>Split every number into primes:<ul className="mt-1 space-y-0.5">{ns.map((n, i) => <li key={i}>{group(n)} = {showFactors([...F[i]])}</li>)}</ul></>,
        <>GCF: take each prime with its <strong>lowest</strong> power: {showFactors(pow(Math.min))}{pow(Math.min).length ? ` = ${group(g)}` : ", because no prime is in every number"}</>,
        <>LCM: take each prime with its <strong>highest</strong> power: {showFactors(pow(Math.max))}{pow(Math.max).length ? ` = ${group(l)}` : ""}</>,
      ]} />
      {primes.length > 0 && <Table label="Powers of each prime" head={["Prime", ...ns.map((n) => group(n)), "GCF", "LCM"]}>
        {primes.map((p) => { const e = F.map((m) => m.get(p) ?? 0), show = (k: number) => (k ? `${p}${k > 1 ? sup(k) : ""}` : "–"); return <tr key={p}><td className={`${td} font-semibold`}>{p}</td>{e.map((k, i) => <td key={i} className={td}>{show(k)}</td>)}<td className={`${td} font-semibold text-emerald-800`}>{show(Math.min(...e))}</td><td className={`${td} font-semibold text-emerald-800`}>{show(Math.max(...e))}</td></tr>; })}
      </Table>}
      <Steps title="By Euclid’s algorithm" items={eu.map((e, i) => <React.Fragment key={i}>GCF of {group(e.a)} and {group(e.b)}: divide, then divide again by the remainder until it is 0.<ul className="mt-1 space-y-0.5 tabular-nums">{e.steps.map(([a, b, q, r], k) => <li key={k}>{group(a)} = {group(q)} × {group(b)} + {r ? group(r) : <strong>0</strong>}</li>)}</ul>The GCF is {group(e.gcd)}.</React.Fragment>)} />
      {ns.length === 2 && <Note>Check: GCF × LCM = {group(BigInt(g) * l)}, the same as {group(ns[0])} × {group(ns[1])}. This only works for two numbers.</Note>}
    </Shell>
  );
}
const Shell: React.FC<{ s: string; setS: (v: string) => void; children: React.ReactNode }> = ({ s, setS, children }) => <div className="space-y-5"><Input label="Numbers" hint="Separate with commas or spaces" value={s} maxLength={260} autoComplete="off" onChange={(e) => setS(e.target.value)} />{children}</div>;
