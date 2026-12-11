"use client";
import React, { useState } from "react";
import { CopyButton, Segmented, Switch, Textarea } from "@/components/ui/form";
import { csvToJson } from "@/lib/tools/calc4";

export default function CsvToJson() {
  const [t, setT] = useState("name,age,city\nAna,31,Jakarta\nBo,27,\"Bandung, West Java\""), [d, setD] = useState<"," | ";" | "\t">(","), [typed, setTyped] = useState(true);
  const rows = csvToJson(t, d, typed), out = JSON.stringify(rows, null, 2);
  const download = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([out], { type: "application/json" })); a.download = "data.json"; a.click(); URL.revokeObjectURL(a.href); };
  return (
    <div className="space-y-4">
      <Textarea label="CSV (first row is the header)" value={t} onChange={(e) => setT(e.target.value)} rows={7} className="font-mono text-sm" />
      <div className="flex flex-wrap items-end gap-6">
        <Segmented label="Delimiter" value={d} onChange={setD} options={[[",", "Comma"], [";", "Semicolon"], ["\t", "Tab"]]} />
        <Switch checked={typed} onChange={setTyped}>Convert numbers and true/false</Switch>
      </div>
      <Textarea label={`JSON (${rows.length} rows)`} value={out} readOnly rows={10} className="font-mono text-sm" />
      <div className="flex flex-wrap gap-2">
        <CopyButton text={out} />
        <button type="button" onClick={download} disabled={!rows.length} className="min-h-[44px] rounded-xl border border-slate-300 px-4 font-semibold hover:bg-slate-50 disabled:opacity-50">Download .json</button>
      </div>
    </div>
  );
}
