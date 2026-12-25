"use client";
import React, { useEffect, useState } from "react";
import { Button, Checkbox, CopyButton, Input, Textarea } from "@/components/ui/form";
import type { Replaced } from "@/lib/tools/x2";

const SAMPLE = "The colour of the new logo is green.\nPrint colour and screen colour can look different.\nColour names are listed in colours.txt.";
const MAX = 400;

export default function FindReplace() {
  const [t, setT] = useState(SAMPLE), [find, setFind] = useState("colour"), [rep, setRep] = useState("color"), [o, setO] = useState({ regex: false, matchCase: false, whole: false });
  const [res, setRes] = useState<(Replaced & { text: string }) | null>(null), [err, setErr] = useState("");
  // Runs in a worker so a runaway pattern such as (a+)+$ is stopped instead of freezing the page and losing the text.
  useEffect(() => {
    let w: Worker | null = null, kill = 0;
    const id = window.setTimeout(() => {
      w = new Worker(new URL("./replace.worker.ts", import.meta.url));
      kill = window.setTimeout(() => { w?.terminate(); setRes(null); setErr("This pattern takes too long on this text. Make it simpler."); }, 3000);
      w.onmessage = (e: MessageEvent<Replaced & { error?: string }>) => { clearTimeout(kill); w?.terminate(); if (e.data.error) { setRes(null); setErr(e.data.error.replace(/^Invalid regular expression: /, "")); } else { setErr(""); setRes({ ...e.data, text: t }); } };
      w.onerror = () => { clearTimeout(kill); setErr("The search could not run in this browser."); };
      w.postMessage({ text: t, find, rep, opts: o });
    }, 120);
    return () => { clearTimeout(id); clearTimeout(kill); w?.terminate(); };
  }, [t, find, rep, o]);
  const n = res?.hits.length ?? 0, parts: React.ReactNode[] = [];
  if (res) {
    let last = 0;
    res.hits.slice(0, MAX).forEach(([s, e, to], i) => {
      parts.push(res.text.slice(last, s), e > s && <del key={`d${i}`} className="rounded bg-rose-100 px-0.5 text-rose-900">{res.text.slice(s, e)}</del>, to && <ins key={`i${i}`} className="rounded bg-emerald-100 px-0.5 text-emerald-900 no-underline">{to}</ins>);
      last = e;
    });
    parts.push(res.text.slice(last, last + 5000));
  }
  return (
    <div className="space-y-5">
      <Textarea label="Your text" value={t} onChange={(e) => setT(e.target.value)} rows={6} placeholder="Paste the text you want to change" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Find" value={find} onChange={(e) => setFind(e.target.value)} autoCapitalize="none" autoComplete="off" spellCheck={false} aria-invalid={!!err} />
        <Input label="Replace with" hint="empty = delete" value={rep} onChange={(e) => setRep(e.target.value)} autoCapitalize="none" autoComplete="off" spellCheck={false} />
      </div>
      <div className="flex flex-wrap gap-x-6">
        <Checkbox checked={o.matchCase} onChange={(matchCase) => setO({ ...o, matchCase })}>Match case</Checkbox><Checkbox checked={o.whole} onChange={(whole) => setO({ ...o, whole })}>Whole words only</Checkbox><Checkbox checked={o.regex} onChange={(regex) => setO({ ...o, regex })}>Regular expression</Checkbox>
      </div>
      {o.regex && <p className="text-sm text-slate-600">In the replacement, $1 is the first group, $&amp; the whole match, \n a line break and \t a tab.</p>}
      <div aria-live="polite">
        {err ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">Pattern problem: {err}</p>
          : <p className="font-display text-2xl font-bold text-slate-900">{!find ? "Type what to find" : <><span className="text-emerald-800">{n.toLocaleString()}</span> replacement{n === 1 ? "" : "s"}</>}</p>}
      </div>
      {res && !err && <>
        {n > 0 && <section><h3 className="mb-1.5 text-sm font-semibold text-slate-800">Preview of changes</h3><div className="max-h-[300px] overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-white p-4 leading-relaxed text-slate-800">{parts}</div>{n > MAX && <p className="mt-1 text-xs text-slate-500">The preview shows the first {MAX} changes. The result holds all of them.</p>}</section>}
        <Textarea label="Result" readOnly value={res.out} rows={6} />
        <div className="flex flex-wrap gap-2"><CopyButton text={res.out} label="Copy result" /><Button variant="secondary" disabled={!n} onClick={() => { setT(res.out); setFind(""); setRep(""); }}>Keep and replace more</Button></div>
      </>}
    </div>
  );
}
