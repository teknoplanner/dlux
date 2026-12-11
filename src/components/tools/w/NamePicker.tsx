"use client";
import React, { useState } from "react";
import { Textarea, Button, Switch, Input } from "@/components/ui/form";
import { randInt } from "@/lib/tools/calc";

export default function NamePicker() {
  const [text, setText] = useState("Amara\nBen\nChen\nDiego\nElif\nFatima\nGrace\nHiro");
  const [n, setN] = useState("1"), [remove, setRemove] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const names = text.split("\n").map((s) => s.trim()).filter(Boolean);
  const k = Math.max(1, Math.min(names.length, Math.floor(Number(n)) || 1));
  const pick = () => {
    const pool = [...names], out: string[] = [];
    for (let i = 0; i < k; i++) out.push(pool.splice(randInt(0, pool.length - 1), 1)[0]);
    setPicked(out);
    if (remove) { const left = [...names]; out.forEach((x) => left.splice(left.indexOf(x), 1)); setText(left.join("\n")); }
  };
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <Textarea label={`Names, one per line (${names.length})`} value={text} onChange={(e) => setText(e.target.value)} rows={10} />
        <div className="grid grid-cols-2 items-end gap-4">
          <Input label="How many to pick" type="number" value={n} onChange={(e) => setN(e.target.value)} />
          <Button onClick={pick} disabled={!names.length}>Pick</Button>
        </div>
        <Switch checked={remove} onChange={setRemove}>Remove picked names from the list</Switch>
      </div>
      <div className="flex min-h-[200px] flex-col items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center" aria-live="polite">
        {picked.length === 0 ? <p className="text-slate-600">The winner appears here.</p> : picked.length === 1
          ? <p className="font-display text-4xl font-bold text-emerald-900 break-words">{picked[0]}</p>
          : <ol className="list-decimal space-y-1 pl-6 text-left text-lg font-semibold text-emerald-900">{picked.map((p, i) => <li key={i}>{p}</li>)}</ol>}
      </div>
    </div>
  );
}
