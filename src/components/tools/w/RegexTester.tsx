"use client";
import React, { useMemo, useState } from "react";
import { Checkbox, Input, Textarea } from "@/components/ui/form";

export default function RegexTester() {
  const [p, setP] = useState("\\b(\\w+)@(\\w+)\\.com\\b"), [flags, setFlags] = useState("gi"), [t, setT] = useState("Write to ana@example.com or BO@test.com today.");
  const toggle = (f: string) => setFlags((x) => (x.includes(f) ? x.replace(f, "") : x + f));
  const res = useMemo(() => {
    try {
      const re = new RegExp(p, flags.includes("g") ? flags : flags + "g"), out: RegExpExecArray[] = [];
      let m: RegExpExecArray | null;
      while ((m = re.exec(t)) && out.length < 1000) { out.push(m); if (m[0] === "") re.lastIndex++; if (!flags.includes("g")) break; }
      return { out };
    } catch (e) { return { err: (e as Error).message }; }
  }, [p, flags, t]);
  const parts: React.ReactNode[] = []; let last = 0;
  res.out?.forEach((m, i) => { parts.push(t.slice(last, m.index), <mark key={i} className="rounded bg-amber-200 px-0.5">{m[0]}</mark>); last = m.index + m[0].length; });
  parts.push(t.slice(last));
  return (
    <div className="space-y-4">
      <Input label="Pattern" value={p} onChange={(e) => setP(e.target.value)} className="font-mono" spellCheck={false} />
      <div className="flex flex-wrap gap-5">
        {[["g", "Global"], ["i", "Ignore case"], ["m", "Multiline"], ["s", "Dot matches newline"]].map(([f, l]) => <Checkbox key={f} checked={flags.includes(f)} onChange={() => toggle(f)}>{l} ({f})</Checkbox>)}
      </div>
      <Textarea label="Test text" value={t} onChange={(e) => setT(e.target.value)} rows={5} />
      {res.err ? <p role="alert" className="text-sm text-rose-700">{res.err}</p> : (
        <>
          <p className="text-sm font-semibold text-slate-800">{res.out!.length} match{res.out!.length === 1 ? "" : "es"}</p>
          <div className="whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-white p-4">{parts}</div>
          {res.out!.some((m) => m.length > 1) && (
            <ol className="space-y-1 text-sm">
              {res.out!.slice(0, 20).map((m, i) => <li key={i} className="font-mono text-slate-700">{i + 1}. {m.slice(1).map((g, k) => `$${k + 1}=${g ?? "∅"}`).join("  ")}</li>)}
            </ol>
          )}
        </>
      )}
    </div>
  );
}
