"use client";
import React, { useMemo, useState } from "react";
import { Textarea } from "@/components/ui/form";
import { diffLines } from "@/lib/tools/calc3";

export default function TextCompare() {
  const [a, setA] = useState(""), [b, setB] = useState("");
  const d = useMemo(() => (a || b ? diffLines(a, b) : []), [a, b]);
  const add = d?.filter((x) => x.k === "add").length ?? 0, del = d?.filter((x) => x.k === "del").length ?? 0;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Textarea label="Original" value={a} onChange={(e) => setA(e.target.value)} rows={8} />
        <Textarea label="Changed" value={b} onChange={(e) => setB(e.target.value)} rows={8} />
      </div>
      {d === null ? <p role="alert" className="text-sm text-rose-700">These texts are too long to compare here. Try under 2,000 lines each.</p>
        : d.length ? (
          <>
            <p className="text-sm text-slate-700"><span className="font-semibold text-emerald-800">{add} added</span> · <span className="font-semibold text-rose-700">{del} removed</span>{!add && !del && " · the texts are identical"}</p>
            <pre className="max-h-[28rem] overflow-auto rounded-xl border border-slate-200 bg-white p-0 text-sm">
              {d.map((x, i) => (
                <div key={i} className={`whitespace-pre-wrap break-words px-3 py-0.5 ${x.k === "add" ? "bg-emerald-50 text-emerald-900" : x.k === "del" ? "bg-rose-50 text-rose-900 line-through decoration-rose-400" : "text-slate-700"}`}>
                  <span aria-hidden className="mr-2 select-none">{x.k === "add" ? "+" : x.k === "del" ? "−" : " "}</span>{x.line || " "}
                </div>
              ))}
            </pre>
          </>
        ) : <p className="text-sm text-slate-600">Paste two versions to see the lines that changed.</p>}
    </div>
  );
}
