"use client";
import React, { useMemo, useState } from "react";
import { CopyButton, Textarea } from "@/components/ui/form";
import { REVERSERS } from "@/lib/tools/x2";

export default function ReverseText() {
  const [t, setT] = useState("Hello world\nWas it a cat I saw?");
  const out = useMemo(() => REVERSERS.map(([k, name, f]) => ({ k, name, text: f(t) })), [t]);
  return (
    <div className="space-y-5">
      <Textarea label="Your text" value={t} onChange={(e) => setT(e.target.value)} className="[&_textarea]:min-h-[110px]" placeholder="Type or paste text" />
      <ul className="space-y-3">
        {out.map(({ k, name, text }, i) => (
          <li key={k} className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-start sm:justify-between ${i === 0 ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white"}`}>
            <div className="min-w-0 flex-1"><h3 className="text-xs font-semibold text-slate-600">{name}</h3><p className={`mt-1 max-h-60 overflow-y-auto whitespace-pre-wrap break-words text-slate-950 ${i === 0 ? "font-display text-2xl font-bold" : "text-lg"}`}>{text || <span className="text-slate-500">Nothing to reverse yet</span>}</p></div>
            <CopyButton text={text} className="shrink-0 self-start" />
          </li>
        ))}
      </ul>
    </div>
  );
}
