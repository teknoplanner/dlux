"use client";
import React, { useState } from "react";
import { Input, Slider } from "@/components/ui/form";
import { longDivision, group, qnum, qstr } from "@/lib/tools/x4";
import { Answer, Err, H, Steps } from "./shared";

type D = Exclude<ReturnType<typeof longDivision>, string>;

export default function LongDivision() {
  const [a, setA] = useState("1234"), [b, setB] = useState("7"), [pl, setPl] = useState(3), d = longDivision(a, b, pl);
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <Input label="Dividend" hint="inside" value={a} inputMode="decimal" autoComplete="off" onChange={(e) => setA(e.target.value)} />
        <Input label="Divisor" hint="outside" value={b} inputMode="decimal" autoComplete="off" onChange={(e) => setB(e.target.value)} />
      </div>
      <Slider label="Decimal places in the working" value={pl} onChange={setPl} min={0} max={12} />
      {typeof d === "string" ? <Err>{d}</Err> : <Result d={d} a={a.trim()} b={b.trim()} />}
    </div>
  );
}

function Result({ d, a, b }: { d: D; a: string; b: string }) {
  const { head, cycle, whole } = d.decimal, whole0 = d.shift === 0 && d.remainder[1] === 1n, long = head.length > 60 || (cycle?.length ?? 0) > 60;
  const bar = (cycle?.length ?? 0) <= 12; // a bar over several lines of digits looks like a strike-through
  const dec = head || cycle ? <>{group(whole)}.{head.slice(0, 60)}{cycle && <span className={bar ? "overline decoration-[3px]" : ""}>{cycle.slice(0, 60)}</span>}{long && "…"}</> : group(whole);
  const facts = !cycle && cycle !== null ? "The decimal ends." : cycle === null ? "The digits repeat with a very long cycle." : bar ? `The barred digits repeat forever, in a cycle of ${cycle.length}.` : `The decimal repeats forever, in a cycle of ${cycle.length} digits${head ? ` after the first ${head.length}` : ""}.`;
  const items: React.ReactNode[] = [];
  if (d.shift) items.push(<>Make the divisor whole: move the decimal point {d.shift} {d.shift === 1 ? "place" : "places"} right in both numbers. {a} ÷ {b} is the same as {d.dividend} ÷ {String(d.by)}.</>);
  let prev = -1n;
  d.steps.forEach((s, i) => { items.push(<>{i ? `Bring down ${s.at >= d.given ? "a 0" : "the next digit"} to make ${s.part}` : `Start with ${s.part}`}{i && prev >= 0n && d.quot.slice(d.steps[i - 1].at + 1, s.at).length ? `, writing 0 in the quotient for each digit that is still too small` : ""}. {String(s.part)} ÷ {String(d.by)} gives {s.digit}: {s.digit} × {String(d.by)} = {String(s.product)}, and {String(s.part)} − {String(s.product)} = {String(s.rest)}.</>); prev = s.rest; });
  if (d.last) items.push(<>{String(d.last)} is left over{d.digits.length > d.intLen ? " at this many decimal places" : ", the remainder"}.</>); else items.push("Nothing is left over, so the division is finished.");
  return <>
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <Answer label={whole0 ? "Quotient and remainder" : "Quotient"} sub={whole0 && d.remainder[0] ? `As a mixed number: ${group(d.whole)} ${qstr([d.remainder[0], d.by])}` : undefined}>{whole0 ? <>{group(d.whole)}{d.remainder[0] ? <> R {group(d.remainder[0])}</> : ""}</> : dec}</Answer>
      <Answer label="As a decimal" sub={facts}>{dec}</Answer>
    </div>
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <div><H>Written layout</H><Layout d={d} /></div>
      <Steps items={items} />
    </div>
  </>;
}

function Layout({ d }: { d: D }) {
  const C = 24, R = 30, by = String(d.by), left = by.length * C + 34, X = (i: number) => left + i * C + C / 2, W = left + d.digits.length * C + 20, dot = d.digits.length > d.intLen;
  const rows = d.steps.length * 2 + 2, Hh = rows * R + 14, Y = (r: number) => r * R + 24;
  const put = (s: string, end: number, row: number, k: string, fill = "#0f172a") => [...s].map((ch, i) => <text key={`${k}${i}`} x={X(end - s.length + 1 + i)} y={Y(row)} fill={fill}>{ch}</text>);
  const end = d.digits.length - 1;
  return (
    <div className="mt-3 max-h-[640px] overflow-auto rounded-xl border border-slate-200 p-3" tabIndex={0} role="region" aria-label="Written long division, scrollable">
      <svg width={W} height={Hh} viewBox={`0 0 ${W} ${Hh}`} className="mx-auto block" role="img" aria-label={`Long division of ${d.dividend} by ${by}. The steps are listed in text beside it.`} fontFamily="ui-monospace, Menlo, monospace" fontSize={20} fontWeight={600} textAnchor="middle">
        {d.quot.map((q, i) => q && <text key={i} x={X(i)} y={Y(0)} fill="#047857" fontWeight={700}>{q}</text>)}
        {[...by].map((ch, i) => <text key={i} x={14 + i * C} y={Y(1)} fill="#0f172a">{ch}</text>)}
        <path d={`M${left - 14} ${Y(1) + 8}q10 -16 0 -31H${W - 8}`} fill="none" stroke="#0f172a" strokeWidth={2} />
        {[...d.digits].map((ch, i) => <text key={i} x={X(i)} y={Y(1)} fill={i < d.given ? "#0f172a" : "#64748b"}>{ch}</text>)}
        {dot && [0, 1].map((r) => <circle key={r} cx={left + d.intLen * C} cy={Y(r) - 1} r={2.4} fill={r ? "#0f172a" : "#047857"} />)}
        {d.steps.map((s, i) => { const next = d.steps[i + 1], p = String(s.product), row = 2 + i * 2, len = Math.max(p.length, String(s.part).length);
          return <g key={i}>
            <text x={X(s.at - len) + 2} y={Y(row)} fill="#64748b">−</text>{put(p, s.at, row, "p", "#64748b")}
            <line x1={X(s.at - len + 1) - C / 2} x2={X(s.at) + C / 2} y1={Y(row) + 7} y2={Y(row) + 7} stroke="#0f172a" strokeWidth={1.5} />
            {next ? put(String(next.part).padStart(next.at - s.at + 1, "0"), next.at, row + 1, "n") : put(String(d.last), end, row + 1, "n", d.last ? "#b45309" : "#0f172a")}
          </g>; })}
      </svg>
    </div>
  );
}
