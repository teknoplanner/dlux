"use client";
import React, { useState } from "react";
import { Input, Slider } from "@/components/ui/form";
import { notations, parseSig, roundSig, sigMarks } from "@/lib/tools/x4";
import { Answer, Err, Note, Table, td } from "./shared";

export default function SignificantFigures() {
  const [s, setS] = useState("0.0040720"), [n, setN] = useState(3), x = parseSig(s), marks = sigMarks(s);
  const out = x && notations(roundSig(x, n)), zeroEnd = out && /0$/.test(out.plain) && !out.plain.includes(".");
  const why = marks ? [...new Map(marks.filter((m) => m.sig !== null).map((m) => [m.why, m])).values()] : [];
  return (
    <div className="space-y-5">
      <Input label="Number" hint="For example 0.00450 or 6.02e23" value={s} maxLength={40} autoComplete="off" autoCapitalize="none" onChange={(e) => setS(e.target.value)} />
      {!x || !marks || !out ? <Err>Type a number such as 0.0045, 1200 or 6.02e23.</Err> : <>
        <Answer label={x.sig === 1 ? "Significant figure" : "Significant figures"}>{x.sig}</Answer>
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="flex flex-wrap justify-center gap-1 font-mono text-2xl sm:text-3xl font-bold" aria-label={`Significant digits: ${marks.filter((m) => m.sig).map((m) => m.ch).join(" ") || "none"}`}>
            {marks.map((m, i) => <span key={i} aria-hidden className={m.sig === null ? "px-0.5 text-slate-700" : m.sig ? "rounded-md bg-emerald-700 px-1 sm:px-1.5 text-white" : "rounded-md bg-slate-100 px-1 sm:px-1.5 text-slate-600 line-through decoration-2"}>{m.ch}</span>)}
          </p>
          <ul className="mt-4 space-y-1.5 text-[15px] text-slate-700">{why.map((m) => <li key={m.why} className="flex items-baseline gap-2"><span aria-hidden className={`h-2.5 w-2.5 shrink-0 rounded-sm ${m.sig ? "bg-emerald-700" : "bg-slate-300"}`} />{m.why}.</li>)}</ul>
          {x.c > 0n && !/[.e]/i.test(x.raw) && /0$/.test(x.raw) && <p className="mt-3 text-sm text-slate-600">If the end zeros were measured, write a point after them ({x.raw}.) or use scientific notation.</p>}
        </div>
        {x.c > 0n && <>
          <div className="space-y-4 border-t border-slate-200 pt-5">
            <Slider label="Round to significant figures" value={n} onChange={setN} min={1} max={10} />
            <Answer label={`Rounded to ${n}`} sub={`In scientific notation: ${out.sci}`}>{out.plain || out.sci}</Answer>
            {zeroEnd && <Note>Written this way, nobody can tell which end zeros count. The scientific form shows it.</Note>}
          </div>
          <Table label="Rounded to 1 to 6 significant figures" head={["Figures", "Rounded", "Scientific"]}>{[1, 2, 3, 4, 5, 6].map((k) => { const r = notations(roundSig(x, k)); return <tr key={k} className={k === n ? "bg-emerald-50" : ""}><td className={td}>{k}</td><td className={`${td} whitespace-nowrap font-semibold`}>{r.plain || r.e}</td><td className={`${td} whitespace-nowrap`}>{r.sci}</td></tr>; })}</Table>
        </>}
      </>}
    </div>
  );
}
