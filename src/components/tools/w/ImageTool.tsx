"use client";
import React, { useEffect, useState } from "react";
import { Button, Checkbox, Input, Segmented, Slider } from "@/components/ui/form";

type Fmt = "image/jpeg" | "image/png" | "image/webp";
const EXT: Record<Fmt, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const kb = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(2)} MB` : `${Math.round(n / 1024)} KB`);

// One engine for the resize, compress and convert tools: everything runs on a canvas in the browser.
export default function ImageTool({ mode }: { mode: "resize" | "compress" | "convert" }) {
  const [img, setImg] = useState<HTMLImageElement | null>(null), [file, setFile] = useState<File | null>(null), [err, setErr] = useState("");
  const [w, setW] = useState(0), [h, setH] = useState(0), [lock, setLock] = useState(true), [pct, setPct] = useState(100);
  const [fmt, setFmt] = useState<Fmt>(mode === "convert" ? "image/png" : "image/jpeg"), [q, setQ] = useState(mode === "compress" ? 70 : 90);
  const [out, setOut] = useState<{ url: string; size: number } | null>(null);
  const load = (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return setErr("That file is not an image.");
    const url = URL.createObjectURL(f), i = new Image();
    i.onload = () => { setErr(""); setFile(f); setImg(i); setW(i.naturalWidth); setH(i.naturalHeight); setPct(100); };
    i.onerror = () => setErr("This image could not be opened. Try a JPG, PNG or WebP file.");
    i.src = url;
  };
  useEffect(() => {
    if (!img || w < 1 || h < 1) return;
    const c = document.createElement("canvas"); c.width = Math.min(w, 16000); c.height = Math.min(h, 16000);
    const ctx = c.getContext("2d")!;
    if (fmt === "image/jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); }
    ctx.imageSmoothingQuality = "high"; ctx.drawImage(img, 0, 0, c.width, c.height);
    let url = "";
    c.toBlob((b) => { if (!b) return setErr("Your browser could not create this format."); url = URL.createObjectURL(b); setOut({ url, size: b.size }); }, fmt, q / 100);
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [img, w, h, fmt, q]);
  const setWidth = (v: number) => { setW(v); if (lock && img) setH(Math.round((v * img.naturalHeight) / img.naturalWidth)); };
  const setHeight = (v: number) => { setH(v); if (lock && img) setW(Math.round((v * img.naturalWidth) / img.naturalHeight)); };
  const scale = (p: number) => { setPct(p); if (img) { setW(Math.round((img.naturalWidth * p) / 100)); setH(Math.round((img.naturalHeight * p) / 100)); } };
  const name = file ? `${file.name.replace(/\.[^.]+$/, "")}-${mode === "resize" ? `${w}x${h}` : mode === "compress" ? "compressed" : "converted"}.${EXT[fmt]}` : "";
  return (
    <div className="space-y-5">
      <label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); load(e.dataTransfer.files[0]); }}
        className="flex min-h-[9rem] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center hover:border-emerald-600 focus-within:border-emerald-600">
        <span className="font-semibold text-slate-900">{file ? file.name : "Choose an image or drop it here"}</span>
        <span className="mt-1 text-sm text-slate-600">{file ? `${img?.naturalWidth} × ${img?.naturalHeight} px · ${kb(file.size)}` : "JPG, PNG, WebP, GIF. The file stays on your device."}</span>
        <input type="file" accept="image/*" className="sr-only" onChange={(e) => load(e.target.files?.[0])} />
      </label>
      {err && <p role="alert" className="text-sm text-rose-700">{err}</p>}
      {img && (
        <>
          {mode === "resize" && (
            <div className="space-y-4">
              <Slider label="Scale" value={pct} onChange={scale} min={5} max={200} step={5} format={(v) => `${v}%`} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Width" type="number" suffix="px" value={w || ""} onChange={(e) => setWidth(Number(e.target.value))} />
                <Input label="Height" type="number" suffix="px" value={h || ""} onChange={(e) => setHeight(Number(e.target.value))} />
              </div>
              <Checkbox checked={lock} onChange={setLock}>Keep the aspect ratio</Checkbox>
            </div>
          )}
          {mode === "compress" && <Slider label="Max width" value={pct} onChange={scale} min={10} max={100} step={5} format={(v) => `${v}% (${Math.round((img.naturalWidth * v) / 100)} px)`} />}
          <Segmented label="Output format" value={fmt} onChange={setFmt} options={[["image/jpeg", "JPG"], ["image/png", "PNG"], ["image/webp", "WebP"]]} />
          {fmt !== "image/png" && <Slider label="Quality" value={q} onChange={setQ} min={10} max={100} step={5} format={(v) => `${v}%`} />}
          {out && (
            <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto]">
              <img src={out.url} alt="Preview of the result" className="max-h-72 w-auto max-w-full rounded-xl border border-slate-200 bg-[repeating-conic-gradient(#f1f5f9_0_25%,#fff_0_50%)] bg-[length:16px_16px]" />
              <div className="space-y-2">
                <p className="text-sm text-slate-700">{w} × {h} px · <strong>{kb(out.size)}</strong>{file && <> ({out.size < file.size ? `${Math.round((1 - out.size / file.size) * 100)}% smaller` : `${Math.round((out.size / file.size - 1) * 100)}% larger`})</>}</p>
                <a href={out.url} download={name} className="inline-flex min-h-[44px] items-center rounded-xl bg-emerald-700 px-5 font-semibold text-white hover:bg-emerald-800">Download {EXT[fmt].toUpperCase()}</a>
              </div>
            </div>
          )}
          <Button variant="secondary" onClick={() => { setImg(null); setFile(null); setOut(null); }}>Start over</Button>
        </>
      )}
    </div>
  );
}
