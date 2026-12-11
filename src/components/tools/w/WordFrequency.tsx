"use client";
import React, { useMemo, useState } from "react";
import { Switch, Textarea } from "@/components/ui/form";
import { wordFrequency } from "@/lib/tools/calc3";

export default function WordFrequency() {
  const [t, setT] = useState(""), [skip, setSkip] = useState(true);
  const list = useMemo(() => wordFrequency(t, skip), [t, skip]), total = list.reduce((a, [, n]) => a + n, 0);
  return (
    <div className="space-y-4">
      <Textarea label="Your text" value={t} onChange={(e) => setT(e.target.value)} rows={8} placeholder="Paste an article, essay or page copy" />
      <Switch checked={skip} onChange={setSkip}>Ignore common words (the, and, of…)</Switch>
      {list.length ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-700"><tr><th className="p-3">#</th><th className="p-3">Word</th><th className="p-3 text-right">Count</th><th className="p-3 text-right">Share</th></tr></thead>
            <tbody>
              {list.slice(0, 50).map(([w, n], i) => (
                <tr key={w} className="border-t border-slate-100"><td className="p-3 text-slate-500">{i + 1}</td><td className="p-3 font-medium">{w}</td><td className="p-3 text-right">{n}</td><td className="p-3 text-right">{((n / total) * 100).toFixed(1)}%</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="text-sm text-slate-600">The top 50 words appear here as you type.</p>}
    </div>
  );
}
