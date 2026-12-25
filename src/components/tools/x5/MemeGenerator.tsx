"use client";
import React, { useEffect, useRef, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { Button, Input, Slider, Switch } from "@/components/ui/form";
import { wrapText, type Box } from "@/lib/tools/x5";
import { Err, FileDrop, download } from "../pdf/shared";
import { ColorField, Note, canvas, toBlob, usePic } from "./shared";

type P = { x: number; y: number }; // center of a text block, as a fraction of the picture
const FONT = 'Impact, Haettenschweiler, "Arial Narrow", "Roboto Condensed", sans-serif';
export default function MemeGenerator() {
  const { pic, err, load, clear } = usePic(), [txt, setTxt] = useState(["Tested it once", "Works on my machine"]), [pos, setPos] = useState<(P | null)[]>([null, null]);
  const [size, setSize] = useState(10), [line, setLine] = useState(12), [upper, setUpper] = useState(true), [fill, setFill] = useState("#ffffff"), [stroke, setStroke] = useState("#000000"), [bg, setBg] = useState("#047857");
  const [boxes, setBoxes] = useState<Box[]>([]), view = useRef<HTMLCanvasElement>(null), drag = useRef<{ i: number; sx: number; sy: number; p: P } | null>(null);
  useEffect(() => {
    const k = pic ? Math.min(1, 2000 / Math.max(pic.w, pic.h)) : 1, W = pic ? Math.round(pic.w * k) : 1080, H = pic ? Math.round(pic.h * k) : 1080;
    const [c, g] = canvas(W, H); g.fillStyle = pic ? "#fff" : bg; g.fillRect(0, 0, W, H); if (pic) g.drawImage(pic.img, 0, 0, W, H);
    const fs = (Math.min(W, H * 1.3) * size) / 100, lh = fs * 1.08; g.font = `bold ${fs}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
    const next = txt.map((t, i) => {
      const ls = t.trim() ? wrapText(upper ? t.toUpperCase() : t, W * 0.94, (s) => g.measureText(s).width) : [], w = Math.max(0, ...ls.map((s) => g.measureText(s).width)), h = ls.length * lh;
      const cx = (pos[i]?.x ?? 0.5) * W, cy = pos[i] ? pos[i]!.y * H : i ? H - h / 2 - H * 0.03 : h / 2 + H * 0.03;
      ls.forEach((s, n) => {
        const y = cy - h / 2 + (n + 0.5) * lh;
        if (line) { g.lineWidth = (fs * line) / 100; g.strokeStyle = stroke; g.strokeText(s, cx, y); }
        g.fillStyle = fill; g.fillText(s, cx, y);
      });
      return { x: (cx - w / 2) / W, y: (cy - h / 2) / H, w: w / W, h: h / H };
    });
    const v = view.current!; v.width = W; v.height = H; v.getContext("2d")!.drawImage(c, 0, 0); setBoxes(next);
  }, [pic, txt, pos, size, line, upper, fill, stroke, bg]);
  const center = (i: number): P => ({ x: boxes[i].x + boxes[i].w / 2, y: boxes[i].y + boxes[i].h / 2 });
  const put = (i: number, p: P) => setPos((a) => a.map((o, k) => (k === i ? { x: Math.min(1, Math.max(0, p.x)), y: Math.min(1, Math.max(0, p.y)) } : o)));
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-3 self-start lg:sticky lg:top-24">
        <div className="flex justify-center rounded-2xl bg-slate-100 p-3">
          <div className="relative touch-none select-none overflow-hidden" onPointerMove={(e) => { const d = drag.current, r = e.currentTarget.getBoundingClientRect(); if (d) put(d.i, { x: d.p.x + (e.clientX - d.sx) / r.width, y: d.p.y + (e.clientY - d.sy) / r.height }); }} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
            <canvas ref={view} role="img" aria-label={`Meme with the text: ${txt.join(", ")}`} className="block max-h-[65vh] max-w-full" />
            {boxes.map((b, i) => b.w > 0 && (
              <button key={i} type="button" aria-label={`${i ? "Bottom" : "Top"} text. Drag or use the arrow keys to move it`} style={{ left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%` }}
                className="absolute cursor-move rounded border-2 border-dashed border-transparent hover:border-white focus:outline-none focus-visible:border-white focus-visible:ring-4 focus-visible:ring-emerald-500"
                onPointerDown={(e) => { e.preventDefault(); e.currentTarget.parentElement!.setPointerCapture(e.pointerId); drag.current = { i, sx: e.clientX, sy: e.clientY, p: center(i) }; }}
                onKeyDown={(e) => { const v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!v) return; e.preventDefault(); const c = center(i), s = e.shiftKey ? 0.05 : 0.01; put(i, { x: c.x + v[0] * s, y: c.y + v[1] * s }); }} />
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button className="flex-1" onClick={async () => { const b = await toBlob(view.current!, "image/jpeg", 0.93); if (b) download(b, "meme.jpg"); }}><Download className="h-4 w-4" />Download meme</Button>
          <Button variant="secondary" onClick={() => setPos([null, null])} disabled={!pos[0] && !pos[1]}><RotateCcw className="h-4 w-4" />Reset text position</Button>
        </div>
      </div>
      <div className="space-y-4">
        <FileDrop accept="image/*" onFiles={(f) => load(f[0])} title={pic ? pic.name : "Choose your picture"} hint={pic ? `${pic.w} × ${pic.h} px` : "Or keep the plain background."} />
        <Err msg={err} />
        {pic ? <Button variant="secondary" onClick={clear} className="w-full">Use a plain background</Button> : <ColorField label="Background" value={bg} onChange={setBg} />}
        {txt.map((t, i) => <Input key={i} label={i ? "Bottom text" : "Top text"} value={t} maxLength={160} onChange={(e) => setTxt((a) => a.map((o, k) => (k === i ? e.target.value : o)))} />)}
        <Slider label="Text size" value={size} onChange={setSize} min={4} max={20} step={0.5} format={(v) => `${v}%`} />
        <Slider label="Outline" value={line} onChange={setLine} min={0} max={24} format={(v) => (v ? `${v}%` : "Off")} />
        <Switch checked={upper} onChange={setUpper}>All capitals</Switch>
        <ColorField label="Text color" value={fill} onChange={setFill} />
        <ColorField label="Outline color" value={stroke} onChange={setStroke} />
        <Note>Use a photo you took or have the right to use. It stays on your device, and no watermark is added.</Note>
      </div>
    </div>
  );
}
