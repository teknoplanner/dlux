"use client";
import React, { useState } from "react";
import { CopyButton, Input, Segmented } from "@/components/ui/form";
import { slugify } from "@/lib/tools/calc2";

export default function SlugGenerator() {
  const [t, setT] = useState("10 Best Budget Phones for Gaming in 2026!"), [sep, setSep] = useState<"-" | "_">("-");
  const out = slugify(t, sep);
  return (
    <div className="space-y-4">
      <Input label="Title or text" value={t} onChange={(e) => setT(e.target.value)} />
      <Segmented label="Separator" value={sep} onChange={setSep} options={[["-", "Hyphen (-)"], ["_", "Underscore (_)"]]} />
      <div>
        <div className="mb-1.5 flex items-center justify-between"><p className="text-sm font-semibold text-slate-800">Slug ({out.length} characters)</p><CopyButton text={out} /></div>
        <output className="block min-h-[52px] break-all rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-[15px] text-slate-900">{out}</output>
      </div>
    </div>
  );
}
