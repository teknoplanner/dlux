"use client";
import React, { useState } from "react";
import { Button, Input, Switch } from "@/components/ui/form";
import { randInt } from "@/lib/tools/calc";

export default function YesNo() {
  const [q, setQ] = useState(""), [maybe, setMaybe] = useState(false), [a, setA] = useState<string | null>(null), [busy, setBusy] = useState(false), [hist, setHist] = useState<string[]>([]);
  const ask = () => {
    setBusy(true); setA(null);
    setTimeout(() => { const opts = maybe ? ["Yes", "No", "Maybe"] : ["Yes", "No"], r = opts[randInt(0, opts.length - 1)]; setA(r); setBusy(false); setHist((h) => [`${q.trim() || "Question"}: ${r}`, ...h].slice(0, 5)); }, 600);
  };
  return (
    <div className="space-y-5">
      <Input label="Your question" hint="optional" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && ask()} placeholder="Should I order pizza tonight?" />
      <Switch checked={maybe} onChange={setMaybe}>Allow “Maybe”</Switch>
      <Button onClick={ask} disabled={busy} className="w-full">{busy ? "Deciding…" : "Ask"}</Button>
      <p aria-live="polite" className={`flex h-32 items-center justify-center rounded-2xl font-display text-6xl font-bold ${a === "Yes" ? "bg-emerald-50 text-emerald-800" : a === "No" ? "bg-rose-50 text-rose-800" : a ? "bg-amber-50 text-amber-900" : "bg-slate-50 text-slate-400"}`}>{busy ? "…" : a ?? "?"}</p>
      {hist.length > 0 && <ul className="space-y-1 text-sm text-slate-700">{hist.map((h, i) => <li key={i}>{h}</li>)}</ul>}
    </div>
  );
}
