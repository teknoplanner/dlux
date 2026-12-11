"use client";
import React, { useState } from "react";
import { Stat, Textarea } from "@/components/ui/form";

const LIMITS: [string, number][] = [["X / Twitter post", 280], ["Google title", 60], ["Meta description", 160], ["SMS (one message)", 160], ["Instagram caption", 2200], ["TikTok caption", 4000], ["YouTube title", 100], ["LinkedIn post", 3000]];

export default function CharacterCounter() {
  const [t, setT] = useState("");
  const chars = [...new Intl.Segmenter().segment(t)].length, noSpace = [...new Intl.Segmenter().segment(t.replace(/\s/g, ""))].length;
  const bytes = new TextEncoder().encode(t).length;
  return (
    <div className="space-y-5">
      <Textarea label="Your text" value={t} onChange={(e) => setT(e.target.value)} rows={7} placeholder="Type or paste here" />
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Characters" value={chars.toLocaleString()} strong />
        <Stat label="Without spaces" value={noSpace.toLocaleString()} />
        <Stat label="Bytes (UTF-8)" value={bytes.toLocaleString()} />
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {LIMITS.map(([name, max]) => {
          const pct = Math.min(100, (chars / max) * 100), over = chars > max;
          return (
            <li key={name} className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="flex justify-between text-sm"><span className="font-medium text-slate-800">{name}</span><span className={over ? "font-semibold text-rose-700" : "text-slate-600"}>{chars}/{max}{over ? ` (${chars - max} over)` : ""}</span></div>
              <div className="mt-2 h-1.5 rounded-full bg-slate-100"><div className={`h-full rounded-full ${over ? "bg-rose-600" : "bg-emerald-600"}`} style={{ width: `${pct}%` }} /></div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
