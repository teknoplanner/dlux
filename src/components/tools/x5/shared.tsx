"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Input } from "@/components/ui/form";
import { hexToRgb, rgbToHex } from "@/lib/tools/calc";
import { sizedSvg } from "@/lib/tools/x5";

export const checker = "bg-[repeating-conic-gradient(#e2e8f0_0_25%,#fff_0_50%)] bg-[length:16px_16px]";
export const Note: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="text-xs leading-relaxed text-slate-500">{children}</p>;

export type Pic = { img: HTMLImageElement; w: number; h: number; name: string; url: string };
export function readImage(f: Blob, name: string): Promise<Pic> {
  return new Promise((ok, no) => {
    const url = URL.createObjectURL(f), img = new Image();
    const fail = () => { URL.revokeObjectURL(url); no(new Error("This image could not be opened. Try a JPG, PNG or WebP file.")); };
    img.onload = () => (img.naturalWidth && img.naturalHeight ? ok({ img, w: img.naturalWidth, h: img.naturalHeight, name, url }) : fail());
    img.onerror = fail; img.src = url;
  });
}
/** One picture at a time: the older object URL is released when it is replaced or the page closes. */
export function usePic(sample?: number) {
  const [pic, setPic] = useState<Pic | null>(null), [err, setErr] = useState(""), job = useRef(0);
  const load = useCallback(async (f?: Blob, name = f instanceof File ? f.name : "image") => {
    if (!f) return;
    const id = ++job.current;
    try { const p = await readImage(f, name); if (id === job.current) { setPic(p); setErr(""); } else URL.revokeObjectURL(p.url); }
    catch (e) { if (id === job.current) setErr((e as Error).message); }
  }, []);
  useEffect(() => { const id = ++job.current; if (sample !== undefined) samplePhoto(sample).then((b) => { if (b && id === job.current) load(b, "sample"); }); return () => { job.current++; }; }, [load, sample]);
  useEffect(() => () => { if (pic) URL.revokeObjectURL(pic.url); }, [pic]);
  return { pic, err, load, clear: () => { job.current++; setPic(null); } };
}
export const toBlob = (c: HTMLCanvasElement, type = "image/png", q = 0.92) => new Promise<Blob | null>((ok) => { try { c.toBlob(ok, type, q); } catch { ok(null); } });
export function canvas(w: number, h: number) {
  const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  const g = c.getContext("2d")!; g.imageSmoothingQuality = "high";
  return [c, g] as const;
}
// Flat landscapes drawn on the spot, so a tool shows a result before a photo is chosen.
const SKIES = [["#bae6fd", "#fef3c7", "#f59e0b", "#6ee7b7", "#059669", "#064e3b"], ["#fecaca", "#fed7aa", "#ef4444", "#fdba74", "#b45309", "#451a03"], ["#0f172a", "#334155", "#f1f5f9", "#475569", "#1e293b", "#020617"], ["#ccfbf1", "#f0fdfa", "#facc15", "#5eead4", "#0d9488", "#134e4a"]];
export function samplePhoto(i: number) {
  const [a, b, sun, h1, h2, h3] = SKIES[i % SKIES.length], [c, g] = canvas(1200, 800), sky = g.createLinearGradient(0, 0, 0, 600);
  sky.addColorStop(0, a); sky.addColorStop(1, b); g.fillStyle = sky; g.fillRect(0, 0, 1200, 800);
  g.fillStyle = sun; g.beginPath(); g.arc(330 + i * 190, 240, 85, 0, 7); g.fill();
  [[h1, 430, 70], [h2, 540, 95], [h3, 670, 60]].forEach(([col, y, amp], k) => {
    g.fillStyle = col as string; g.beginPath(); g.moveTo(0, 800);
    for (let x = 0; x <= 1200; x += 10) g.lineTo(x, (y as number) + Math.sin(x / (150 + k * 45) + k * 2 + i) * (amp as number));
    g.lineTo(1200, 800); g.fill();
  });
  return toBlob(c, "image/jpeg", 0.95);
}
/** Rasterize SVG text through an <img>: scripts and outside files in the SVG never run or load there. */
export async function svgToCanvas(svg: string, w: number, h: number, bg = "") {
  const [c, g] = canvas(w, h), p = await readImage(new Blob([sizedSvg(svg, c.width, c.height)], { type: "image/svg+xml" }), "svg").catch(() => { throw new Error("The browser could not draw this SVG. Check that the code is complete and every tag is closed."); });
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); }
  g.drawImage(p.img, 0, 0, c.width, c.height); URL.revokeObjectURL(p.url);
  return c;
}

export const ColorField: React.FC<{ label: string; value: string; onChange: (hex: string) => void; className?: string }> = ({ label, value, onChange, className }) => {
  const [text, setText] = useState(value), bad = !hexToRgb(text);
  useEffect(() => { setText((t) => { const c = hexToRgb(t); return c && rgbToHex(...c) === value ? t : value; }); }, [value]);
  return (
    <div className={className}>
      <div className="flex items-end gap-2">
        <label className="relative order-last h-[46px] w-[46px] shrink-0 cursor-pointer overflow-hidden rounded-xl border border-slate-300 shadow-sm focus-within:ring-4 focus-within:ring-emerald-600/30" style={{ background: value }}>
          <span className="sr-only">{label} picker</span>
          <input type="color" className="absolute inset-0 h-full w-full cursor-pointer opacity-0" value={value} onChange={(e) => onChange(e.target.value)} />
        </label>
        <Input label={label} value={text} aria-invalid={bad} onChange={(e) => { setText(e.target.value); const c = hexToRgb(e.target.value); if (c) onChange(rgbToHex(...c)); }} className="min-w-0 flex-1" spellCheck={false} />
      </div>
      {bad && <p role="alert" className="mt-1 text-xs text-red-800">Use a HEX code such as #10b981.</p>}
    </div>
  );
};
/** A value that copies itself when pressed. */
export const CopyRow: React.FC<{ label: string; text: string }> = ({ label, text }) => {
  const [done, setDone] = useState(false);
  return (
    <button type="button" onClick={async () => { await navigator.clipboard?.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); }} aria-label={`Copy ${label} ${text}`}
      className="flex min-h-[44px] w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 text-left transition-colors hover:border-emerald-600 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/30">
      <span className="w-9 text-xs font-semibold text-slate-500">{label}</span>
      <span className="min-w-0 flex-1 break-words font-mono text-sm font-semibold text-slate-900">{text}</span>
      {done ? <Check className="h-4 w-4 text-emerald-700" aria-hidden /> : <Copy className="h-4 w-4 text-slate-500" aria-hidden />}
    </button>
  );
};
export const CodeBox: React.FC<{ code: string; label: string }> = ({ code, label }) => (
  <pre tabIndex={0} aria-label={label} className="max-h-[28rem] overflow-auto rounded-xl bg-slate-900 p-4 font-mono text-[13px] leading-relaxed text-slate-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/40"><code>{code}</code></pre>
);
