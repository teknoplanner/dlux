"use client";
import React, { useState } from "react";
import { CopyButton, Input, Segmented, Tabs } from "@/components/ui/form";
import { nice, notations, parseSig, sigOp, sup, type Sig } from "@/lib/tools/x4";
import { Answer, Err, Note } from "./shared";

const BAD = "Type a number such as 0.00045, 6.022e23 or 4.5 x 10^-3.";
const E10: React.FC<{ v: string }> = ({ v }) => <span className="break-all">{v}</span>;

export default function ScientificNotation() {
  return <Tabs tabs={[{ value: "c", label: "Convert", content: <Convert /> }, { value: "a", label: "Calculate", content: <Arithmetic /> }]} />;
}

function Forms({ x }: { x: Sig }) {
  const n = notations(x);
  const rows: [string, string, string?][] = [["Standard form", n.plain || "Too long to write out"], ["E notation", n.e, "for calculators, Excel and code"], ["Engineering notation", n.eng, n.prefix ? `prefix ${n.prefix}` : "exponent in steps of 3"], ["Order of magnitude", x.c ? `10${sup(n.exp)}` : "None"], ["Significant figures", x.c ? String(x.sig) : "0"]];
  return <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200 px-4">{rows.map(([k, v, s]) => <div key={k} className="py-3 sm:flex sm:items-baseline sm:justify-between sm:gap-6"><dt className="shrink-0 text-sm text-slate-600">{k}{s && <span className="text-slate-500"> ({s})</span>}</dt><dd className="mt-0.5 font-semibold tabular-nums text-slate-900 sm:text-right"><E10 v={v} /></dd></div>)}</dl>;
}

function Convert() {
  const [s, setS] = useState("0.000450"), x = parseSig(s);
  return (
    <div className="space-y-5">
      <Input label="Number" hint="Any notation" value={s} maxLength={80} autoComplete="off" autoCapitalize="none" onChange={(e) => setS(e.target.value)} />
      {!x ? <Err>{BAD}</Err> : <>
        <Answer label="Scientific notation"><E10 v={notations(x).sci} /></Answer>
        <Forms x={x} />
        <div className="flex flex-wrap gap-2"><CopyButton text={notations(x).sci} label="Copy scientific" /><CopyButton text={notations(x).e} label="Copy E notation" /></div>
        {x.c > 0n && <Note>The decimal point moves {nice(Math.abs(notations(x).exp))} {Math.abs(notations(x).exp) === 1 ? "place" : "places"} {notations(x).exp < 0 ? "to the right, so the exponent is negative" : notations(x).exp ? "to the left, so the exponent is positive" : "so the exponent is 0"}. Zeros at the end of a whole number such as 4500 are treated as placeholders. Write 4500. or 4.500e3 if they were measured.</Note>}
      </>}
    </div>
  );
}

function Arithmetic() {
  const [a, setA] = useState("6.02e23"), [b, setB] = useState("1.5 x 10^-4"), [op, setOp] = useState<"+" | "−" | "×" | "÷">("×");
  const x = parseSig(a), y = parseSig(b), r = x && y ? sigOp(x, op, y) : null;
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><Input label="First number" value={a} maxLength={80} autoComplete="off" autoCapitalize="none" onChange={(e) => setA(e.target.value)} /><Input label="Second number" value={b} maxLength={80} autoComplete="off" autoCapitalize="none" onChange={(e) => setB(e.target.value)} /></div>
      <Segmented label="Operation" value={op} onChange={setOp} options={[["+", "Add"], ["−", "Subtract"], ["×", "Multiply"], ["÷", "Divide"]]} />
      {!x || !y ? <Err>{BAD}</Err> : !r ? <Err>{op === "÷" && !y.c ? "Dividing by zero has no answer." : "These exponents are too far apart to work out here."}</Err> : <>
        <Answer label={`${notations(x).sci} ${op} ${notations(y).sci}`} sub={r.rule}><E10 v={notations(r.rounded).sci} /></Answer>
        <Forms x={r.rounded} />
        <Note><span className="break-all">Before rounding: {notations(r.full).sci.length > 40 ? notations(r.full).sci.replace(/^(.{24})\d*/, "$1…") : notations(r.full).sci}</span></Note>
      </>}
    </div>
  );
}
