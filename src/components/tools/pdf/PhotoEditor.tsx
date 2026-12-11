"use client";
import React, { useEffect, useRef, useState } from "react";
import { Download, FlipHorizontal2, RotateCcw, RotateCw, Undo2 } from "lucide-react";
import { Button, Segmented, Slider } from "@/components/ui/form";
import { kb } from "@/lib/tools/pdf";
import { Err, FileDrop, download } from "./shared";

type Adj = { bright: number; contrast: number; sat: number; warm: number; blur: number; gray: number; sepia: number };
const ZERO: Adj = { bright: 100, contrast: 100, sat: 100, warm: 0, blur: 0, gray: 0, sepia: 0 };
const PRESETS: [string, Partial<Adj>][] = [["Original", {}], ["Vivid", { contrast: 115, sat: 140 }], ["Warm", { warm: 30, sat: 110 }], ["B&W", { gray: 100, contrast: 115 }], ["Vintage", { sepia: 60, contrast: 90, bright: 105 }], ["Fade", { contrast: 80, sat: 70, bright: 110 }]];
const RATIOS = [["free", "Free"], ["1", "1:1"], ["0.8", "4:5"], ["1.7778", "16:9"], ["0.5625", "9:16"]] as const;
type Crop = { x: number; y: number; w: number; h: number }; // fractions of the rotated image

const filterOf = (a: Adj) => `brightness(${a.bright}%) contrast(${a.contrast}%) saturate(${a.sat}%) grayscale(${a.gray}%) sepia(${Math.min(100, a.sepia + a.warm * 0.6)}%) hue-rotate(${-a.warm * 0.3}deg) blur(${a.blur}px)`;

function draw(img: HTMLImageElement, rot: number, flip: boolean, a: Adj, scale: number, crop?: Crop) {
  const sw = img.naturalWidth, sh = img.naturalHeight, side = rot % 180 !== 0;
  const W = Math.round((side ? sh : sw) * scale), H = Math.round((side ? sw : sh) * scale);
  const full = document.createElement("canvas"); full.width = W; full.height = H;
  const g = full.getContext("2d")!;
  g.filter = filterOf({ ...a, blur: a.blur * scale });
  g.translate(W / 2, H / 2); g.rotate((rot * Math.PI) / 180); if (flip) g.scale(-1, 1);
  g.drawImage(img, (-sw * scale) / 2, (-sh * scale) / 2, sw * scale, sh * scale);
  if (!crop) return full;
  const out = document.createElement("canvas");
  out.width = Math.max(1, Math.round(crop.w * W)); out.height = Math.max(1, Math.round(crop.h * H));
  out.getContext("2d")!.drawImage(full, -crop.x * W, -crop.y * H);
  return out;
}

export default function PhotoEditor() {
  const [file, setFile] = useState<File | null>(null), [img, setImg] = useState<HTMLImageElement | null>(null), [err, setErr] = useState("");
  const [rot, setRot] = useState(0), [flip, setFlip] = useState(false), [adj, setAdj] = useState<Adj>(ZERO), [ratio, setRatio] = useState<string>("free");
  const [crop, setCrop] = useState<Crop>({ x: 0, y: 0, w: 1, h: 1 }), [fmt, setFmt] = useState<"jpeg" | "png">("jpeg"), [saving, setSaving] = useState(false);
  const view = useRef<HTMLCanvasElement>(null), box = useRef<HTMLDivElement>(null), drag = useRef<{ mode: "move" | "size"; sx: number; sy: number; c: Crop } | null>(null);

  const load = (f?: File) => {
    if (!f?.type.startsWith("image/")) { if (f) setErr("Choose an image file."); return; }
    const i = new Image(); i.onload = () => { setImg(i); setFile(f); setErr(""); setRot(0); setFlip(false); setAdj(ZERO); setRatio("free"); setCrop({ x: 0, y: 0, w: 1, h: 1 }); };
    i.onerror = () => setErr("This image could not be opened."); i.src = URL.createObjectURL(f);
  };
  useEffect(() => {
    if (!img || !view.current) return;
    const scale = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight)), c = draw(img, rot, flip, adj, scale), v = view.current;
    v.width = c.width; v.height = c.height; v.getContext("2d")!.drawImage(c, 0, 0);
  }, [img, rot, flip, adj]);

  const aspect = () => { const v = view.current!; return v.width / v.height; };
  const applyRatio = (r: string) => {
    setRatio(r);
    if (r === "free" || !view.current) return setCrop({ x: 0, y: 0, w: 1, h: 1 });
    const want = +r, a = aspect(); // want = w/h in pixels; fractions: w*a / h = want
    let w = 1, h = (w * a) / want; if (h > 1) { h = 1; w = (want * h) / a; }
    setCrop({ x: (1 - w) / 2, y: (1 - h) / 2, w, h });
  };
  const turn = (d: number) => { setRot((r) => (r + d + 360) % 360); setCrop({ x: 0, y: 0, w: 1, h: 1 }); setRatio("free"); };

  const onMove = (e: React.PointerEvent) => {
    const d = drag.current; if (!d || !box.current) return;
    const r = box.current.getBoundingClientRect(), dx = (e.clientX - d.sx) / r.width, dy = (e.clientY - d.sy) / r.height, c = d.c;
    if (d.mode === "move") return setCrop({ ...c, x: Math.min(1 - c.w, Math.max(0, c.x + dx)), y: Math.min(1 - c.h, Math.max(0, c.y + dy)) });
    let w = Math.min(1 - c.x, Math.max(0.05, c.w + dx)), h = Math.min(1 - c.y, Math.max(0.05, c.h + dy));
    if (ratio !== "free") { const a = aspect(); h = (w * a) / +ratio; if (c.y + h > 1) { h = 1 - c.y; w = (+ratio * h) / a; } }
    setCrop({ ...c, w, h });
  };
  const save = () => {
    setSaving(true);
    // Let the button repaint before the heavy full-size render blocks the page.
    setTimeout(() => {
      const out = draw(img!, rot, flip, adj, outScale, crop);
      out.toBlob((b) => { setSaving(false); if (b) download(b, `${file!.name.replace(/\.[^.]+$/, "")}-edited.${fmt === "jpeg" ? "jpg" : "png"}`); }, `image/${fmt}`, 0.92);
    }, 50);
  };
  const set = (k: keyof Adj) => (v: number) => setAdj((a) => ({ ...a, [k]: v }));
  // iPhone Safari refuses canvases over about 16.7 million pixels, so very large photos are scaled to fit.
  const outScale = img ? Math.min(1, Math.sqrt(16e6 / (img.naturalWidth * img.naturalHeight))) : 1;
  const outW = img ? Math.round(crop.w * outScale * (rot % 180 ? img.naturalHeight : img.naturalWidth)) : 0, outH = img ? Math.round(crop.h * outScale * (rot % 180 ? img.naturalWidth : img.naturalHeight)) : 0;

  return (
    <div className="space-y-4">
      <FileDrop accept="image/*" onFiles={(f) => load(f[0])} title={file ? file.name : "Choose a photo or drop it here"} hint={file ? `${img?.naturalWidth} × ${img?.naturalHeight} px · ${kb(file.size)}` : "Crop, rotate, straighten colors and apply filters."} />
      <Err msg={err} />
      {img && (
        <div className="live-in grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="space-y-3">
            <div className="flex justify-center rounded-2xl bg-slate-100 p-3">
              <div ref={box} className="relative inline-block touch-none select-none overflow-hidden" onPointerMove={onMove} onPointerUp={() => { drag.current = null; }}>
                <canvas ref={view} className="block max-h-[60vh] max-w-full" />
                <div className="absolute cursor-move border-2 border-white shadow-[0_0_0_9999px_rgba(15,23,42,0.5)]" style={{ left: `${crop.x * 100}%`, top: `${crop.y * 100}%`, width: `${crop.w * 100}%`, height: `${crop.h * 100}%` }}
                  onPointerDown={(e) => { box.current!.setPointerCapture(e.pointerId); drag.current = { mode: "move", sx: e.clientX, sy: e.clientY, c: crop }; }}>
                  <span className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3" aria-hidden>{Array.from({ length: 9 }, (_, i) => <span key={i} className="border border-white/30" />)}</span>
                  <span role="slider" aria-label="Resize crop" aria-valuenow={Math.round(crop.w * 100)} tabIndex={0}
                    onKeyDown={(e) => { const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 0.02 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -0.02 : 0; if (!d) return; e.preventDefault(); setCrop((c) => { const w = Math.min(1 - c.x, Math.max(0.05, c.w + d)); const h = ratio === "free" ? Math.min(1 - c.y, Math.max(0.05, c.h + d)) : Math.min(1 - c.y, (w * aspect()) / +ratio); return { ...c, w, h }; }); }} className="absolute bottom-0.5 right-0.5 h-8 w-8 cursor-nwse-resize rounded-full border-2 border-white bg-emerald-600"
                    onPointerDown={(e) => { e.stopPropagation(); box.current!.setPointerCapture(e.pointerId); drag.current = { mode: "size", sx: e.clientX, sy: e.clientY, c: crop }; }} />
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" aria-label="Rotate left" onClick={() => turn(-90)}><RotateCcw className="h-4 w-4" /></Button>
              <Button variant="secondary" aria-label="Rotate right" onClick={() => turn(90)}><RotateCw className="h-4 w-4" /></Button>
              <Button variant="secondary" aria-label="Flip horizontally" onClick={() => setFlip((f) => !f)}><FlipHorizontal2 className="h-4 w-4" /></Button>
              <Button variant="secondary" onClick={() => { setAdj(ZERO); setRot(0); setFlip(false); applyRatio("free"); }}><Undo2 className="h-4 w-4" />Reset all</Button>
            </div>
            <Segmented label="Crop shape" value={ratio} onChange={applyRatio} options={RATIOS} />
          </div>
          <div className="space-y-4">
            <div>
              <p className="mb-1.5 text-sm font-semibold text-slate-800">Filters</p>
              <div className="grid grid-cols-3 gap-2">
                {PRESETS.map(([n, p]) => <button key={n} type="button" onClick={() => setAdj({ ...ZERO, ...p })} className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-2 text-sm text-slate-800 transition-colors hover:border-emerald-600 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/15">{n}</button>)}
              </div>
            </div>
            <Slider label="Brightness" value={adj.bright} min={40} max={180} onChange={set("bright")} format={(v) => `${v - 100 > 0 ? "+" : ""}${v - 100}`} />
            <Slider label="Contrast" value={adj.contrast} min={40} max={180} onChange={set("contrast")} format={(v) => `${v - 100 > 0 ? "+" : ""}${v - 100}`} />
            <Slider label="Saturation" value={adj.sat} min={0} max={200} onChange={set("sat")} format={(v) => `${v - 100 > 0 ? "+" : ""}${v - 100}`} />
            <Slider label="Warmth" value={adj.warm} min={0} max={60} onChange={set("warm")} />
            <Slider label="Blur" value={adj.blur} min={0} max={10} onChange={set("blur")} format={(v) => `${v} px`} />
            <Segmented label="Save as" value={fmt} onChange={setFmt} options={[["jpeg", "JPG"], ["png", "PNG"]]} />
            <Button onClick={save} disabled={saving} className="w-full"><Download className="h-4 w-4" />{saving ? "Saving full size…" : `Download ${outW} × ${outH}`}</Button>
          </div>
        </div>
      )}
      <p className="text-xs leading-relaxed text-slate-500">Editing happens on your device; the photo is never uploaded. The download keeps the full resolution of the cropped area, up to 16 megapixels.</p>
    </div>
  );
}
