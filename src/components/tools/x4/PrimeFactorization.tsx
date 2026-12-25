"use client";
import React, { useMemo, useState } from "react";
import { Button, Input } from "@/components/ui/form";
import { divisors, group, isPrime, nextPrime, primeFactors, showFactors, wholeNumber } from "@/lib/tools/x4";
import { Answer, Err, Facts, H, Note } from "./shared";

export default function PrimeFactorization() {
  const [s, setS] = useState("360"), n = wholeNumber(s);
  const r = useMemo(() => { if (!(n >= 1)) return null; const f = primeFactors(n); return { f, prime: isPrime(n), div: divisors(f), next: nextPrime(n, 1), prev: nextPrime(n, -1) }; }, [n]);
  const flat = r ? r.f.flatMap(([p, e]) => Array<number>(e).fill(p)) : [];
  return (
    <div className="space-y-5">
      <Input label="Whole number" hint="1 to 9,007,199,254,740,991" value={s} inputMode="numeric" autoComplete="off" onChange={(e) => setS(e.target.value)} />
      {!r ? <Err>Enter a whole number from 1 to 9,007,199,254,740,991.</Err> : <>
        <Answer label={n === 1 ? "1 has no prime factors" : r.prime ? `${group(n)} is a prime number` : `${group(n)} is not prime`} sub={flat.length > 1 && r.f.length < flat.length ? `Written out: ${flat.join(" × ")}` : undefined}>{n === 1 ? "1" : r.prime ? "Prime" : showFactors(r.f)}</Answer>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="space-y-4">
            <Facts rows={[["Prime?", r.prime ? "Yes" : n === 1 ? "No, 1 is neither prime nor composite" : "No, composite"], ["Number of divisors", group(r.div.length)], ["Sum of divisors", group(r.f.reduce((t, [p, e]) => t * ((BigInt(p) ** BigInt(e + 1) - 1n) / BigInt(p - 1)), 1n))], ["Previous prime", r.prev ? group(r.prev) : "None"], ["Next prime", r.next ? group(r.next) : "Above the limit"]]} />
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" disabled={!r.prev} onClick={() => setS(String(r.prev))}>Previous prime</Button>
              <Button variant="secondary" disabled={!r.next} onClick={() => setS(String(r.next))}>Next prime</Button>
            </div>
          </div>
          {flat.length > 1 && <Tree n={n} f={flat} />}
        </div>
        <div>
          <H>Divisors of {group(n)}</H>
          <ul className="mt-3 flex max-h-56 flex-wrap gap-1.5 overflow-y-auto" tabIndex={0} aria-label="Divisors">{r.div.slice(0, 400).map((d) => <li key={d} className="rounded-lg bg-slate-100 px-2.5 py-1 text-sm font-medium tabular-nums text-slate-800">{group(d)}</li>)}</ul>
          {r.div.length > 400 && <Note>The first 400 of {group(r.div.length)} are shown.</Note>}
        </div>
      </>}
    </div>
  );
}

// Smallest prime branches off left, the rest carries on to the right.
function Tree({ n, f }: { n: number; f: number[] }) {
  const wide = String(n).length * 4 + 14, dx = Math.max(34, wide * 0.72), W = 80 + wide * 2 + dx * (f.length - 1), Hh = 40 + 56 * (f.length - 1);
  let rest = n; const nodes: React.ReactNode[] = [], lines: React.ReactNode[] = [];
  const size = (v: number) => Math.max(30, group(v).length * 8 + 14);
  const node = (v: number, x: number, y: number, prime: boolean, k: string) => { const w = size(v); return <g key={k}><rect x={x - w / 2} y={y - 14} width={w} height={28} rx={14} fill={prime ? "#047857" : "#fff"} stroke={prime ? "#047857" : "#94a3b8"} strokeWidth={1.5} /><text x={x} y={y + 4.5} textAnchor="middle" fontSize={13} fontWeight={700} fill={prime ? "#fff" : "#0f172a"}>{group(v)}</text></g>; };
  const X = (i: number) => 50 + wide + i * dx;
  f.forEach((p, i) => {
    const last = i === f.length - 1, y = 20 + i * 56;
    nodes.push(node(rest, X(i), y, last, `r${i}`)); if (last) return;
    const px = Math.min(X(i) - dx * 0.7, X(i + 1) - size(rest / p) / 2 - size(p) / 2 - 8); // clear of the next, wider number
    lines.push(<path key={i} d={`M${px} ${y + 56}L${X(i)} ${y}L${X(i + 1)} ${y + 56}`} fill="none" stroke="#94a3b8" strokeWidth={1.5} />);
    nodes.push(node(p, px, y + 56, true, `p${i}`)); rest /= p;
  });
  return <figure><figcaption><H>Factor tree</H></figcaption><div className="mt-3 max-h-[420px] overflow-auto rounded-xl border border-slate-200 p-3" tabIndex={0} role="region" aria-label="Factor tree, scrollable"><svg width={W} height={Hh} viewBox={`0 0 ${W} ${Hh}`} className="block" role="img" aria-label={`Factor tree of ${n}: ${f.join(" times ")}`}>{lines}{nodes}</svg></div></figure>;
}
