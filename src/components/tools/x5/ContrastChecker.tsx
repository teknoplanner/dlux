"use client";
import React, { useState } from "react";
import { ArrowUpDown, Check, X } from "lucide-react";
import { Button } from "@/components/ui/form";
import { contrast, hexToRgb, rgbToHex } from "@/lib/tools/calc";
import { nearestPassing } from "@/lib/tools/x5";
import { ColorField, Note } from "./shared";

const RULES: [string, string, number][] = [["AA", "Normal text", 4.5], ["AA", "Large text", 3], ["AA", "Icons and controls", 3], ["AAA", "Normal text", 7], ["AAA", "Large text", 4.5]];
export default function ContrastChecker() {
  const [fg, setFg] = useState("#6b9e8a"), [bg, setBg] = useState("#ffffff"), a = hexToRgb(fg)!, b = hexToRgb(bg)!, r = contrast(a, b);
  const shown = (Math.floor(r * 100) / 100).toFixed(2); // cut, not rounded: 4.499 must not read as 4.50
  const fixes = [4.5, 7].filter((t) => r < t).map((t) => ({ t, fg: nearestPassing(a, b, t), bg: nearestPassing(b, a, t) }));
  const fix = (c: [number, number, number], on: "text" | "bg", name: string, set: (h: string) => void) => { const h = rgbToHex(...c); return (
    <button type="button" onClick={() => set(h)} aria-label={`Use ${h} as ${name}`} className="flex min-h-[56px] items-center gap-3 rounded-xl border border-slate-200 p-2 text-left transition-colors hover:border-emerald-600 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/30">
      <span className="flex h-11 w-14 items-center justify-center rounded-lg border border-slate-200 text-lg font-bold" style={on === "text" ? { color: h, background: bg } : { color: fg, background: h }}>Aa</span>
      <span><span className="block font-mono text-sm font-bold text-slate-900">{h}</span><span className="text-xs text-slate-600">as {name}, {(Math.floor(contrast(c, on === "text" ? b : a) * 100) / 100).toFixed(2)}:1</span></span>
    </button>); };
  return (
    <div className="space-y-6">
      <div className="grid items-start gap-4 sm:grid-cols-[1fr_auto_1fr]">
        <ColorField label="Text color" value={fg} onChange={setFg} />
        <Button variant="secondary" className="justify-self-center px-3 sm:mt-[26px]" aria-label="Swap the two colors" onClick={() => { setFg(bg); setBg(fg); }}><ArrowUpDown className="h-4 w-4 sm:rotate-90" /></Button>
        <ColorField label="Background color" value={bg} onChange={setBg} />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="flex flex-col justify-center rounded-2xl border border-slate-200 p-6" style={{ background: bg, color: fg }}>
          <p className="font-display text-2xl font-bold">Large text, 24 px</p>
          <p className="mt-2 text-base">Body text at 16 px. Can you read this line without effort, in daylight, on a phone?</p>
          <p className="mt-2 text-xs">Small print at 12 px is the hardest test.</p>
          <span className="mt-4 inline-flex min-h-[44px] items-center self-start rounded-xl border-2 px-4 text-sm font-bold" style={{ borderColor: fg }}>Outlined button</span>
        </div>
        <div aria-live="polite">
          <p className="text-sm font-semibold text-slate-600">Contrast ratio</p>
          <p className={`font-display text-6xl font-bold tabular-nums ${r >= 4.5 ? "text-emerald-800" : "text-red-800"}`}>{shown}<span className="text-3xl">:1</span></p>
          <ul className="mt-3 divide-y divide-slate-100">
            {RULES.map(([l, n, min]) => { const ok = r >= min; return <li key={l + n} className="flex items-center gap-3 py-2 text-sm"><span className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold ${ok ? "bg-emerald-100 text-emerald-900" : "bg-red-100 text-red-900"}`}>{ok ? <Check className="h-3.5 w-3.5" aria-hidden /> : <X className="h-3.5 w-3.5" aria-hidden />}{ok ? "Pass" : "Fail"}</span><span className="font-semibold text-slate-900">{l}</span><span className="text-slate-700">{n}</span><span className="ml-auto tabular-nums text-slate-600">{min}:1</span></li>; })}
          </ul>
        </div>
      </div>
      {fixes.length === 0 ? <p className="rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-900">This pair passes every level, including AAA for normal text.</p> : fixes.map((f) => (
        <div key={f.t}>
          <h3 className="mb-2 text-sm font-semibold text-slate-800">Nearest colors that pass {f.t === 7 ? "AAA" : "AA"} for normal text ({f.t}:1)</h3>
          {f.fg || f.bg ? <div className="grid gap-2 sm:grid-cols-2">{f.fg && fix(f.fg, "text", "text color", setFg)}{f.bg && fix(f.bg, "bg", "background", setBg)}</div> : <p className="text-sm text-slate-700">Changing one color is not enough for this pair. Change both.</p>}
        </div>
      ))}
      <Note>Large text means at least 24 px, or 18.66 px when bold. Ratios are cut to two decimals, never rounded up, because WCAG does not allow rounding to a pass.</Note>
    </div>
  );
}
