"use client";
import React, { useState } from "react";
import { Button, CopyButton, Segmented, Textarea } from "@/components/ui/form";

export default function JsonFormatter() {
  const [t, setT] = useState('{"name":"D Lucky X","tools":["json","base64"],"free":true}'), [indent, setIndent] = useState<"2" | "4" | "tab">("2");
  const [out, setOut] = useState(""), [err, setErr] = useState("");
  const run = (minify: boolean) => {
    try {
      const v = JSON.parse(t);
      setOut(JSON.stringify(v, null, minify ? undefined : indent === "tab" ? "\t" : +indent)); setErr("");
    } catch (e) {
      const m = String((e as Error).message), pos = /position (\d+)/.exec(m);
      const line = pos ? t.slice(0, +pos[1]).split("\n").length : 0;
      setErr(line ? `${m} (line ${line})` : m); setOut("");
    }
  };
  return (
    <div className="space-y-4">
      <Textarea label="JSON" value={t} onChange={(e) => setT(e.target.value)} rows={8} spellCheck={false} className="font-mono" />
      <div className="flex flex-wrap items-end gap-3">
        <Segmented label="Indent" value={indent} onChange={setIndent} options={[["2", "2 spaces"], ["4", "4 spaces"], ["tab", "Tab"]]} />
        <Button onClick={() => run(false)}>Format</Button>
        <Button variant="secondary" onClick={() => run(true)}>Minify</Button>
      </div>
      {err && <p role="alert" className="rounded-xl bg-rose-50 p-4 font-mono text-sm text-rose-800">{err}</p>}
      {out && (
        <div>
          <div className="mb-1.5 flex items-center justify-between"><p className="text-sm font-semibold text-slate-800">Valid JSON</p><CopyButton text={out} /></div>
          <pre className="max-h-[480px] overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm text-slate-900">{out}</pre>
        </div>
      )}
    </div>
  );
}
