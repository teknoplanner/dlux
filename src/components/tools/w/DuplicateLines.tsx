"use client";
import React, { useState } from "react";
import { Checkbox, CopyButton, Segmented, Textarea } from "@/components/ui/form";
import { dedupeLines } from "@/lib/tools/calc2";

export default function DuplicateLines() {
  const [t, setT] = useState("apple\nBanana\napple\ncherry\nbanana\n\ncherry");
  const [ignoreCase, setIc] = useState(true), [trim, setTrim] = useState(true), [removeEmpty, setRe] = useState(true), [sort, setSort] = useState<"none" | "az" | "za">("none");
  const r = dedupeLines(t, { ignoreCase, trim, removeEmpty, sort });
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <Textarea label="Your list" value={t} onChange={(e) => setT(e.target.value)} rows={10} />
        <div className="space-y-1">
          <Checkbox checked={ignoreCase} onChange={setIc}>Ignore upper and lower case</Checkbox>
          <Checkbox checked={trim} onChange={setTrim}>Trim spaces at both ends</Checkbox>
          <Checkbox checked={removeEmpty} onChange={setRe}>Remove empty lines</Checkbox>
        </div>
        <Segmented label="Sort" value={sort} onChange={setSort} options={[["none", "Keep order"], ["az", "A to Z"], ["za", "Z to A"]]} />
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between"><p className="text-sm font-semibold text-slate-800">{r.removed} removed</p><CopyButton text={r.text} /></div>
        <output className="block min-h-[240px] whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-4 text-[15px] text-slate-900">{r.text}</output>
      </div>
    </div>
  );
}
