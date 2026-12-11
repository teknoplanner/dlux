"use client";
import React, { useEffect, useRef, useState } from "react";
import { Button, CopyButton, Input, Select, Textarea } from "@/components/ui/form";
import { AiLimitError, aiText, secondsLeft } from "@/lib/tools/ai";

export type Field =
  | { id: string; kind: "textarea"; label: string; placeholder?: string; rows?: number; max?: number; required?: boolean; initial?: string }
  | { id: string; kind: "input"; label: string; placeholder?: string; hint?: string; max?: number; required?: boolean; initial?: string }
  | { id: string; kind: "select"; label: string; options: readonly (readonly [string, string])[]; initial: string };

// Shared engine for the AI text tools: form, cooldown, loading, errors and copyable output.
export default function AiTextTool({ fields, system, build, action, outputLabel = "Result" }: {
  fields: Field[]; system: string; build: (v: Record<string, string>) => string; action: string; outputLabel?: string;
}) {
  const [v, setV] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.id, f.initial ?? ""])));
  const [out, setOut] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [wait, setWait] = useState(0);
  const ctrl = useRef<AbortController>();
  useEffect(() => {
    setWait(secondsLeft("text"));
    const id = setInterval(() => setWait(secondsLeft("text")), 1000);
    return () => { clearInterval(id); ctrl.current?.abort(); };
  }, []);
  const missing = fields.some((f) => f.kind !== "select" && f.required && !v[f.id]?.trim());
  const run = async () => {
    setBusy(true); setErr(""); ctrl.current = new AbortController();
    try { setOut(await aiText(system, build(v), ctrl.current.signal)); }
    catch (e) {
      if (e instanceof AiLimitError) { localStorage.setItem("ai-last-text", String(Date.now() - (45 - e.retryAfter) * 1000)); setErr(`The free AI service allows one request every 45 seconds per visitor. Try again in ${e.retryAfter} s.`); }
      else if ((e as Error).name !== "AbortError") setErr((e as Error).message === "Failed to fetch" ? "Could not reach the AI service. Check your connection and try again." : (e as Error).message);
    } finally { setBusy(false); setWait(secondsLeft("text")); }
  };
  return (
    <div className="space-y-4">
      {fields.map((f) => f.kind === "textarea" ? (
        <Textarea key={f.id} label={f.label} placeholder={f.placeholder} rows={f.rows ?? 6} maxLength={f.max ?? 4000} hint={f.max ? `${(v[f.id] || "").length}/${f.max}` : undefined} value={v[f.id]} onChange={(e) => setV((x) => ({ ...x, [f.id]: e.target.value }))} />
      ) : f.kind === "input" ? (
        <Input key={f.id} label={f.label} hint={f.hint} placeholder={f.placeholder} maxLength={f.max ?? 300} value={v[f.id]} onChange={(e) => setV((x) => ({ ...x, [f.id]: e.target.value }))} />
      ) : (
        <Select key={f.id} label={f.label} value={v[f.id]} onChange={(val) => setV((x) => ({ ...x, [f.id]: val }))} options={f.options} />
      ))}
      <Button onClick={run} disabled={busy || missing || wait > 0} className="w-full sm:w-auto">
        {busy ? "Writing…" : wait > 0 ? `Ready in ${wait} s` : action}
      </Button>
      {err && <p role="alert" className="text-sm text-rose-700">{err}</p>}
      <div aria-live="polite">
        {busy && <p className="animate-pulse text-sm text-slate-600">The AI is working. This usually takes 5 to 20 seconds.</p>}
        {out && !busy && (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-800">{outputLabel}</p>
            <div className="whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-white p-4 text-slate-900">{out}</div>
            <CopyButton text={out} />
          </div>
        )}
      </div>
      <p className="text-xs text-slate-600">Powered by the free <a href="https://pollinations.ai" target="_blank" rel="noopener" className="underline">Pollinations.ai</a> API. Your text is sent to their service to generate the answer, so do not paste private information. AI can make mistakes: check facts before you use them.</p>
    </div>
  );
}
