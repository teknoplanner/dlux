"use client";
import React, { useState } from "react";
import { Input, Stat, CopyButton } from "@/components/ui/form";
import { hexToRgb, rgbToHex, rgbToHsl, contrast } from "@/lib/tools/calc";

function Picker({ label, hex, setHex }: { label: string; hex: string; setHex: (v: string) => void }) {
  const ok = hexToRgb(hex);
  return (
    <div className="flex items-end gap-3">
      <label className="relative h-[46px] w-[46px] shrink-0 cursor-pointer overflow-hidden rounded-xl border border-slate-300 shadow-sm" style={{ background: ok ? rgbToHex(...ok) : "#fff" }}>
        <span className="sr-only">{label} picker</span>
        <input type="color" className="absolute inset-0 h-full w-full cursor-pointer opacity-0" value={ok ? rgbToHex(...ok) : "#000000"} onChange={(e) => setHex(e.target.value)} />
      </label>
      <Input label={label} value={hex} onChange={(e) => setHex(e.target.value)} className="flex-1" spellCheck={false} />
    </div>
  );
}

const Badge = ({ pass, children }: { pass: boolean; children: React.ReactNode }) => (
  <span className={`rounded-lg px-2.5 py-1 text-xs font-bold ${pass ? "bg-emerald-100 text-emerald-900" : "bg-rose-100 text-rose-900"}`}>{children} {pass ? "pass" : "fail"}</span>
);

export default function ColorConverter() {
  const [fg, setFg] = useState("#047857"), [bg, setBg] = useState("#ffffff");
  const a = hexToRgb(fg), b = hexToRgb(bg);
  const rgb = a ? `rgb(${a.join(", ")})` : "", hsl = a ? (([h, s, l]) => `hsl(${h}, ${s}%, ${l}%)`)(rgbToHsl(...a)) : "";
  const ratio = a && b ? contrast(a, b) : 0;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Picker label="Text color (HEX)" hex={fg} setHex={setFg} />
        <Picker label="Background (HEX)" hex={bg} setHex={setBg} />
      </div>
      {!a || !b ? <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Enter a HEX code like #10b981 or #0f0.</p> : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {[["HEX", rgbToHex(...a)], ["RGB", rgb], ["HSL", hsl]].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div><p className="text-xs font-semibold text-slate-500">{k}</p><p className="font-mono text-sm font-semibold text-slate-900">{v}</p></div>
                <CopyButton text={v} label="Copy" className="min-h-[36px] px-3" />
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-slate-200 p-6" style={{ background: rgbToHex(...b), color: rgbToHex(...a) }}>
            <p className="text-2xl font-bold">Large text sample</p>
            <p className="mt-1 text-base">Normal body text sample. The quick brown fox jumps over the lazy dog.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Stat label="Contrast ratio" value={`${ratio.toFixed(2)} : 1`} strong />
            <div className="flex flex-wrap gap-2">
              <Badge pass={ratio >= 4.5}>AA normal</Badge><Badge pass={ratio >= 3}>AA large</Badge>
              <Badge pass={ratio >= 7}>AAA normal</Badge><Badge pass={ratio >= 4.5}>AAA large</Badge>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
