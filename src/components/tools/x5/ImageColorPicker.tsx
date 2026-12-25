"use client";
import React, { useEffect, useRef, useState } from "react";
import { rgbToHex, rgbToHsl, hexToRgb } from "@/lib/tools/calc";
import { palette } from "@/lib/tools/x5";
import { Err, FileDrop } from "../pdf/shared";
import { CopyRow, Note, canvas, usePic } from "./shared";

const N = 11; // magnifier shows 11 × 11 pixels
export default function ImageColorPicker() {
  const { pic, err, load } = usePic(0), view = useRef<HTMLCanvasElement>(null), lens = useRef<HTMLCanvasElement>(null);
  const [at, setAt] = useState<{ x: number; y: number } | null>(null), [active, setActive] = useState(false), [hover, setHover] = useState("#000000"), [hex, setHex] = useState("#f59e0b");
  const [hist, setHist] = useState<string[]>([]), [pal, setPal] = useState<{ hex: string; share: number }[]>([]);
  useEffect(() => {
    if (!pic) return;
    // Very large photos are read at 16 megapixels, the most an iPhone canvas can hold.
    const k = Math.min(1, Math.sqrt(16e6 / (pic.w * pic.h))), c = view.current!; c.width = Math.round(pic.w * k); c.height = Math.round(pic.h * k);
    c.getContext("2d", { willReadFrequently: true })!.drawImage(pic.img, 0, 0, c.width, c.height);
    const s = Math.min(1, 200 / Math.max(pic.w, pic.h)), [t, g] = canvas(pic.w * s, pic.h * s); g.drawImage(pic.img, 0, 0, t.width, t.height);
    const p = palette(g.getImageData(0, 0, t.width, t.height).data, 8); setPal(p); if (p[0]) setHex(p[0].hex);
    setAt({ x: c.width >> 1, y: c.height >> 1 }); setHist([]);
  }, [pic]);
  const read = (x: number, y: number) => { const [r, g, b, a] = view.current!.getContext("2d")!.getImageData(x, y, 1, 1).data; return a ? rgbToHex(r, g, b) : null; };
  useEffect(() => {
    if (!at || !lens.current) return;
    setHover(read(at.x, at.y) ?? "transparent");
    const g = lens.current.getContext("2d")!, w = lens.current.width; g.imageSmoothingEnabled = false; g.fillStyle = "#fff"; g.fillRect(0, 0, w, w);
    g.drawImage(view.current!, at.x - (N >> 1), at.y - (N >> 1), N, N, 0, 0, w, w);
    const s = w / N, m = (N >> 1) * s; g.lineWidth = 4; g.strokeStyle = "#fff"; g.strokeRect(m, m, s, s); g.lineWidth = 2; g.strokeStyle = "#0f172a"; g.strokeRect(m - 1, m - 1, s + 2, s + 2);
  }, [at, active]);
  const pos = (e: React.PointerEvent) => { const c = view.current!, r = c.getBoundingClientRect(), f = (v: number, m: number) => Math.min(m - 1, Math.max(0, Math.floor(v * m))); return { x: f((e.clientX - r.left) / r.width, c.width), y: f((e.clientY - r.top) / r.height, c.height) }; };
  const pick = (p: { x: number; y: number }) => { const c = read(p.x, p.y); if (!c) return; setHex(c); setHist((h) => [c, ...h.filter((x) => x !== c)].slice(0, 12)); };
  const key = (e: React.KeyboardEvent) => {
    if (!at) return;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); return pick(at); }
    const v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!v) return;
    e.preventDefault(); const c = view.current!, s = e.shiftKey ? 20 : 1; setActive(true);
    setAt({ x: Math.min(c.width - 1, Math.max(0, at.x + v[0] * s)), y: Math.min(c.height - 1, Math.max(0, at.y + v[1] * s)) });
  };
  const rgb = hexToRgb(hex)!, [h, s, l] = rgbToHsl(...rgb), c = view.current, right = !!(at && c && at.x < c.width / 2);
  const swatch = (col: string, title?: string) => (
    <button key={col} type="button" onClick={() => setHex(col)} aria-label={`Show ${col}${title ? `, ${title} of the picture` : ""}`} aria-pressed={hex === col} className="flex min-w-0 flex-col items-center gap-1 rounded-xl p-1 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/40">
      <span className={`h-11 w-full rounded-lg border ${hex === col ? "border-slate-900 ring-2 ring-slate-900" : "border-slate-300"}`} style={{ background: col }} />
      <span className="font-mono text-[11px] text-slate-700">{col}</span>{title && <span className="text-[11px] text-slate-500">{title}</span>}
    </button>
  );
  return (
    <div className="space-y-5">
      <FileDrop accept="image/*" onFiles={(f) => load(f[0])} title={pic && pic.name !== "sample" ? pic.name : "Choose an image or drop it here"} hint={pic && pic.name !== "sample" ? `${pic.w} × ${pic.h} px` : "Photo, logo or screenshot. The picture below is a sample to try."} />
      <Err msg={err} />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="flex justify-center rounded-2xl bg-slate-100 p-3">
          <div className="relative">
            <canvas ref={view} tabIndex={0} role="application" aria-label="Picture. Click a point to pick its color, or move with the arrow keys and press Enter" onKeyDown={key} onBlur={() => setActive(false)}
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setActive(true); setAt(pos(e)); }} onPointerMove={(e) => { setActive(true); setAt(pos(e)); }} onPointerUp={(e) => { pick(pos(e)); if (e.pointerType !== "mouse") setActive(false); }} onPointerLeave={() => setActive(false)}
              className="block max-h-[60vh] max-w-full cursor-crosshair touch-none focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600" />
            {active && at && c && <span aria-hidden className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white ring-1 ring-slate-900" style={{ left: `${((at.x + 0.5) / c.width) * 100}%`, top: `${((at.y + 0.5) / c.height) * 100}%` }} />}
            <div aria-hidden className={`pointer-events-none absolute top-2 overflow-hidden rounded-xl border-2 border-white bg-white shadow-lg ${right ? "right-2" : "left-2"} ${active ? "" : "hidden"}`}>
              <canvas ref={lens} width={220} height={220} className="block h-[110px] w-[110px]" />
              <p className="py-1 text-center font-mono text-xs font-semibold text-slate-900">{hover}</p>
            </div>
          </div>
        </div>
        <div className="space-y-2" aria-live="polite">
          <div className="h-28 rounded-2xl border border-slate-200" style={{ background: hex }} />
          <p className="font-display text-3xl font-bold uppercase text-slate-900">{hex}</p>
          <CopyRow label="HEX" text={hex} /><CopyRow label="RGB" text={`rgb(${rgb.join(", ")})`} /><CopyRow label="HSL" text={`hsl(${h}, ${s}%, ${l}%)`} />
        </div>
      </div>
      {pal.length > 0 && <div><h3 className="mb-2 text-sm font-semibold text-slate-800">Main colors in this picture</h3><div className="grid grid-cols-4 gap-2 sm:grid-cols-8">{pal.map((p) => swatch(p.hex, `${p.share < 0.01 ? "<1" : Math.round(p.share * 100)}%`))}</div></div>}
      {hist.length > 0 && <div><h3 className="mb-2 text-sm font-semibold text-slate-800">Colors you picked</h3><div className="grid grid-cols-4 gap-2 sm:grid-cols-8">{hist.map((x) => swatch(x))}</div></div>}
      <Note>Click the picture to pick the pixel under the pointer. With a keyboard: Tab to the picture, arrow keys to move one pixel (Shift for 20), Enter to pick. The image stays on your device.</Note>
    </div>
  );
}
