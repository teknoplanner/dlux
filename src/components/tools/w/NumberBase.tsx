"use client";
import React, { useState } from "react";
import { Input, Segmented, CopyButton } from "@/components/ui/form";
import { convertBase } from "@/lib/tools/calc2";

const BASES = [["10", "Decimal"], ["2", "Binary"], ["16", "Hex"], ["8", "Octal"]] as const;

export default function NumberBase() {
  const [v, setV] = useState("2026"), [from, setFrom] = useState<(typeof BASES)[number][0]>("10");
  const n = convertBase(v, +from);
  return (
    <div className="space-y-5">
      <Segmented label="Input is" value={from} onChange={setFrom} options={BASES} />
      <Input label="Number" value={v} onChange={(e) => setV(e.target.value)} spellCheck={false} autoCapitalize="off" className="font-mono" />
      {n === null ? <p className="rounded-xl bg-rose-50 p-4 text-rose-800" role="alert">That is not a valid {BASES.find((b) => b[0] === from)![1].toLowerCase()} number.</p> : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {BASES.map(([b, l]) => {
            const out = (n < 0n ? "-" : "") + (n < 0n ? -n : n).toString(+b).toUpperCase();
            return (
              <li key={b} className="flex items-center gap-3 px-4 py-2.5">
                <span className="w-20 shrink-0 text-sm font-semibold text-slate-600">{l}</span>
                <code className="min-w-0 flex-1 break-all font-mono text-[15px] text-slate-900">{out}</code>
                <CopyButton text={out} label="Copy" />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
