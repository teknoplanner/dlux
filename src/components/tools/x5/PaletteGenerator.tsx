"use client";
import React, { useState } from "react";
import { Lock, LockOpen, Shuffle } from "lucide-react";
import { Button, CopyButton, Segmented } from "@/components/ui/form";
import { contrast, hexToRgb } from "@/lib/tools/calc";
import { HARMONIES, harmony, hslToHex, shades } from "@/lib/tools/x5";
import { CodeBox, ColorField, CopyRow, Note } from "./shared";

const ink = (h: string) => (contrast(hexToRgb(h)!, [255, 255, 255]) >= 4.5 ? "#ffffff" : "#0f172a");
export default function PaletteGenerator() {
  const [type, setType] = useState("Analogous"), [cols, setCols] = useState(() => harmony("#0d9488", "Analogous")), [lock, setLock] = useState([false, false, false, false, false]), [sel, setSel] = useState(0), [out, setOut] = useState<"css" | "tw3" | "tw4">("css");
  const fill = (base: string, t: string, force?: number) => { const n = harmony(base, t); setCols((c) => c.map((o, i) => (lock[i] && i !== force ? o : n[i]))); };
  const random = () => {
    const r = (a: number, b: number) => a + Math.random() * (b - a), other = Object.keys(HARMONIES).filter((k) => k !== type), t = lock[0] ? other[Math.floor(r(0, other.length))] : type;
    setType(t); fill(lock[0] ? cols[0] : hslToHex(r(0, 360), r(45, 85), r(35, 60)), t); // a locked base gets a new harmony instead
  };
  const sh = shades(cols[sel]);
  const code = out === "css" ? `:root {\n${cols.map((c, i) => `  --color-${i + 1}: ${c};`).join("\n")}\n\n${sh.map(([n, c]) => `  --brand-${n}: ${c};`).join("\n")}\n}`
    : out === "tw4" ? `@theme {\n${cols.map((c, i) => `  --color-palette-${i + 1}: ${c};`).join("\n")}\n${sh.map(([n, c]) => `  --color-brand-${n}: ${c};`).join("\n")}\n}`
    : `// tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: {\n        palette: { ${cols.map((c, i) => `${i + 1}: "${c}"`).join(", ")} },\n        brand: {\n${sh.map(([n, c]) => `          ${n}: "${c}",`).join("\n")}\n        },\n      },\n    },\n  },\n};`;
  return (
    <div className="space-y-6">
      <div className="grid overflow-hidden rounded-2xl border border-slate-200 sm:grid-cols-5" role="group" aria-label="Palette">
        {cols.map((c, i) => (
          <div key={i} className="flex items-center justify-between gap-2 p-3 transition-colors sm:min-h-[15rem] sm:flex-col sm:justify-end sm:pb-5" style={{ background: c, color: ink(c) }}>
            <button type="button" aria-pressed={sel === i} aria-label={`Edit color ${i + 1}, ${c}`} onClick={() => setSel(i)} className={`min-h-[44px] rounded-lg px-2 font-mono text-base font-bold uppercase focus:outline-none focus-visible:ring-4 focus-visible:ring-current ${sel === i ? "underline decoration-2 underline-offset-8" : ""}`}>{c}</button>
            <button type="button" aria-pressed={lock[i]} aria-label={`${lock[i] ? "Unlock" : "Lock"} color ${i + 1}`} onClick={() => setLock((l) => l.map((v, k) => (k === i ? !v : v)))} className="flex h-11 w-11 items-center justify-center rounded-lg focus:outline-none focus-visible:ring-4 focus-visible:ring-current">{lock[i] ? <Lock className="h-5 w-5" strokeWidth={2.5} /> : <LockOpen className="h-5 w-5 opacity-70" />}</button>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2"><Button onClick={random} disabled={lock.every(Boolean)}><Shuffle className="h-4 w-4" />New palette</Button><CopyButton text={cols.join(", ")} label="Copy all HEX codes" /></div>
      <Segmented label="Harmony" value={type} onChange={(t) => { setType(t); fill(cols[0], t); }} options={Object.keys(HARMONIES).map((k) => [k, k] as const)} />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <ColorField label={`Color ${sel + 1}${sel ? "" : " (base)"}`} value={cols[sel]} onChange={(h) => (sel ? setCols((c) => c.map((o, i) => (i === sel ? h : o))) : fill(h, type, 0))} />
          <div><h3 className="mb-2 text-sm font-semibold text-slate-800">Shades of color {sel + 1}</h3><div className="grid gap-1.5 sm:grid-cols-2">{sh.map(([n, c]) => <div key={n} className="flex items-center gap-2"><span className="h-11 w-11 shrink-0 rounded-lg border border-slate-200" style={{ background: c }} /><div className="min-w-0 flex-1"><CopyRow label={String(n)} text={c} /></div></div>)}</div></div>
        </div>
        <div className="space-y-3">
          <Segmented label="Export" value={out} onChange={setOut} options={[["css", "CSS"], ["tw4", "Tailwind 4"], ["tw3", "Tailwind 3"]]} />
          <CodeBox code={code} label="Palette code" /><CopyButton text={code} label="Copy code" />
        </div>
      </div>
      <Note>Changing color 1 rebuilds the unlocked colors around it. Lock a color to keep it while you try new palettes.</Note>
    </div>
  );
}
