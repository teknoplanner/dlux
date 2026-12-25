"use client";
import React, { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { Button, Segmented, Select } from "@/components/ui/form";
import { baseName } from "@/lib/tools/pdf";
import { dragCrop, fitCrop, type Box, type Grip } from "@/lib/tools/x5";
import { Err, FileDrop, download } from "../pdf/shared";
import { Note, canvas, toBlob, usePic } from "./shared";

type Shape = "0" | "1" | "0.8" | "1.7778" | "circle" | "passport";
const SHAPES: [Shape, string][] = [["0", "Free"], ["1", "1:1"], ["0.8", "4:5"], ["1.7778", "16:9"], ["circle", "Circle"], ["passport", "Passport"]];
const DOCS: Record<string, [string, number, number]> = { us: ["2 × 2 in (United States)", 50.8, 50.8], eu: ["35 × 45 mm (UK, Schengen, Japan)", 35, 45], ca: ["50 × 70 mm (Canada)", 50, 70], cn: ["33 × 48 mm (China)", 33, 48] };
const GRIPS: [Grip, string, string][] = [["nw", "top left", "-left-1 -top-1 cursor-nwse-resize"], ["ne", "top right", "-right-1 -top-1 cursor-nesw-resize"], ["sw", "bottom left", "-bottom-1 -left-1 cursor-nesw-resize"], ["se", "bottom right", "-bottom-1 -right-1 cursor-nwse-resize"]];
const EDGES: [Grip, string][] = [["n", "inset-x-10 -top-2 h-5 cursor-ns-resize"], ["s", "inset-x-10 -bottom-2 h-5 cursor-ns-resize"], ["w", "inset-y-10 -left-2 w-5 cursor-ew-resize"], ["e", "inset-y-10 -right-2 w-5 cursor-ew-resize"]];
const MAX = 16e6; // iPhone Safari refuses larger canvases

export default function ImageCropper() {
  const { pic, err, load } = usePic(0), [shape, setShape] = useState<Shape>("0"), [doc, setDoc] = useState("eu"), [size, setSize] = useState<"full" | "print">("full");
  const [crop, setCrop] = useState<Box>({ x: 0, y: 0, w: 1, h: 1 }), [fmt, setFmt] = useState<"jpeg" | "png">("jpeg"), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null), drag = useRef<{ g: Grip; x: number; y: number; c: Box } | null>(null);
  const passport = shape === "passport", circle = shape === "circle", [, mmW, mmH] = DOCS[doc];
  const ratio = passport ? mmW / mmH : circle ? 1 : +shape === 1.7778 ? 16 / 9 : +shape;
  const print = passport && size === "print", outW = print ? Math.round((mmW / 25.4) * 300) : Math.round(crop.w), outH = print ? Math.round((mmH / 25.4) * 300) : Math.round(crop.h);
  useEffect(() => { if (pic) { setCrop(fitCrop(pic.w, pic.h, ratio)); setMsg(""); } }, [pic, ratio]);

  const grab = (g: Grip) => (e: React.PointerEvent) => { e.preventDefault(); (e.currentTarget as HTMLElement).focus(); box.current!.setPointerCapture(e.pointerId); drag.current = { g, x: e.clientX, y: e.clientY, c: crop }; };
  const move = (e: React.PointerEvent) => {
    const d = drag.current; if (!d || !pic) return;
    const k = pic.w / box.current!.getBoundingClientRect().width;
    setCrop(dragCrop(d.c, d.g, (e.clientX - d.x) * k, (e.clientY - d.y) * k, pic.w, pic.h, ratio));
  };
  const keys = (g: Grip) => (e: React.KeyboardEvent) => {
    const v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!v || !pic) return;
    e.preventDefault(); const s = e.shiftKey ? Math.max(10, pic.w / 20) : Math.max(1, Math.round(pic.w / 200));
    setCrop((c) => dragCrop(c, g, v[0] * s, v[1] * s, pic.w, pic.h, ratio));
  };
  const save = async () => {
    if (!pic) return;
    setBusy(true); setMsg("");
    const type = circle ? "png" : fmt;
    const make = async (k: number) => {
      const [c, g] = canvas(outW * k, outH * k);
      if (circle) { g.beginPath(); g.arc(c.width / 2, c.height / 2, c.width / 2, 0, 7); g.clip(); } else if (type === "jpeg") { g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); }
      const x = Math.round(crop.x), y = Math.round(crop.y); g.drawImage(pic.img, x, y, Math.min(Math.round(crop.w), pic.w - x), Math.min(Math.round(crop.h), pic.h - y), 0, 0, c.width, c.height);
      return toBlob(c, `image/${type}`, 0.95);
    };
    let b = await make(1);
    if (!b && outW * outH > MAX) { b = await make(Math.sqrt(MAX / (outW * outH))); setMsg("This phone or browser cannot save a picture that large, so the file was scaled to 16 megapixels."); }
    setBusy(false);
    if (b) download(b, `${baseName(pic.name)}-cropped.${type === "png" ? "png" : "jpg"}`); else setMsg("Your browser could not create the file. Try a smaller photo.");
  };
  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  return (
    <div className="space-y-5">
      <FileDrop accept="image/*" onFiles={(f) => load(f[0])} title={pic && pic.name !== "sample" ? pic.name : "Choose a photo or drop it here"} hint={pic && pic.name !== "sample" ? `${pic.w} × ${pic.h} px` : "JPG, PNG or WebP. The photo below is a sample to try."} />
      <Err msg={err} />
      <Segmented label="Crop shape" value={shape} onChange={setShape} options={SHAPES} />
      {passport && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Photo size" value={doc} onChange={setDoc} options={Object.entries(DOCS).map(([k, v]) => [k, v[0]] as const)} />
          <Segmented label="Download as" value={size} onChange={setSize} options={[["full", "Full resolution"], ["print", "Print, 300 dpi"]]} />
        </div>
      )}
      {pic && (
        <>
          <div className="flex justify-center overflow-hidden rounded-2xl bg-slate-900 p-3">
            <div ref={box} className="relative touch-none select-none" onPointerMove={move} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
              <img src={pic.url} alt="The picture you are cropping" draggable={false} className="block max-h-[60vh] max-w-full" />
              <div className="absolute inset-0 overflow-hidden" aria-hidden><div className={`absolute border border-white/70 shadow-[0_0_0_9999px_rgba(15,23,42,0.6)] ${circle ? "rounded-full" : ""}`} style={{ left: pct(crop.x, pic.w), top: pct(crop.y, pic.h), width: pct(crop.w, pic.w), height: pct(crop.h, pic.h) }} /></div>
              <div className="absolute" style={{ left: pct(crop.x, pic.w), top: pct(crop.y, pic.h), width: pct(crop.w, pic.w), height: pct(crop.h, pic.h) }}>
                <button type="button" aria-label="Crop area. Drag or use the arrow keys to move it" onPointerDown={grab("move")} onKeyDown={keys("move")} className="absolute inset-0 grid w-full cursor-move grid-cols-3 grid-rows-3 border-2 border-white focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500">
                  {Array.from({ length: 9 }, (_, i) => <span key={i} className="border border-white/25" />)}
                </button>
                {!ratio && EDGES.map(([g, c]) => <span key={g} onPointerDown={grab(g)} className={`absolute ${c}`} />)}
                {GRIPS.map(([g, l, c]) => (
                  <button key={g} type="button" aria-label={`Resize from the ${l} corner with the arrow keys`} onPointerDown={grab(g)} onKeyDown={keys(g)} className={`group absolute flex h-11 w-11 focus:outline-none ${g.includes("n") ? "items-start" : "items-end"} ${g.includes("w") ? "justify-start" : "justify-end"} ${c}`}>
                    <span className="h-5 w-5 rounded-full border-2 border-white bg-emerald-600 shadow group-focus-visible:ring-4 group-focus-visible:ring-emerald-400" />
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <p className="font-display text-3xl font-bold tabular-nums text-slate-900">{outW} × {outH} <span className="text-base font-semibold text-slate-600">px</span></p>
            <div className="flex flex-wrap items-end gap-3">
              {!circle && <Segmented value={fmt} onChange={setFmt} options={[["jpeg", "JPG"], ["png", "PNG"]]} />}
              <Button onClick={save} disabled={busy} className="min-h-[52px]"><Download className="h-4 w-4" />{busy ? "Saving…" : `Download ${circle ? "PNG" : "photo"}`}</Button>
            </div>
          </div>
        </>
      )}
      <Err msg={msg} />
      {circle && <Note>A circle is saved as PNG, because JPG cannot keep the corners transparent.</Note>}
      {passport && <Note>This sets the size and shape only. Check your passport office for its rules on head size, background and expression.</Note>}
      <Note>Drag the frame or a corner. With a keyboard, press Tab to reach the frame or a corner and use the arrow keys (hold Shift for bigger steps). The photo stays on your device.</Note>
    </div>
  );
}
