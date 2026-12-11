"use client";
import React, { useState } from "react";
import { Button, Slider } from "@/components/ui/form";

const CHARS: [string, string, string][] = [
  ["ㅤ", "Hangul filler (U+3164)", "Most games and apps, including Free Fire and many chat apps"],
  ["⠀", "Braille blank (U+2800)", "WhatsApp, Instagram and Discord messages"],
  ["​", "Zero-width space (U+200B)", "Separating words with no visible gap"],
  [" ", "No-break space (U+00A0)", "Keeping two words on one line"],
];

export default function InvisibleCharacter() {
  const [n, setN] = useState(1), [done, setDone] = useState("");
  const copy = async (c: string, label: string) => { try { await navigator.clipboard.writeText(c.repeat(n)); setDone(label); setTimeout(() => setDone(""), 1500); } catch { setDone("Copy blocked: select the box and copy manually"); } };
  return (
    <div className="space-y-4">
      <Slider label="How many characters" value={n} onChange={setN} min={1} max={20} />
      <ul className="space-y-2">
        {CHARS.map(([c, name, use]) => (
          <li key={name} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
            <div className="min-w-[12rem] flex-1"><p className="font-semibold text-slate-900">{name}</p><p className="text-sm text-slate-600">{use}</p></div>
            <input aria-label={`${name} to copy`} readOnly value={c.repeat(n)} onFocus={(e) => e.target.select()} className="min-h-[44px] w-20 rounded-lg border border-dashed border-slate-300 bg-slate-50 text-center" />
            <Button onClick={() => copy(c, name)}>{done === name ? "Copied" : "Copy"}</Button>
          </li>
        ))}
      </ul>
      {done && !CHARS.some(([, nm]) => nm === done) && <p role="alert" className="text-sm text-rose-700">{done}</p>}
      <p className="text-sm text-slate-600">Some apps remove blank names or messages. If one character does not work, try another or add a normal letter.</p>
    </div>
  );
}
