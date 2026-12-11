"use client";
import React, { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { Button, Segmented } from "@/components/ui/form";
import { Err, FileDrop, Private, download } from "./shared";

// Transformers.js (Apache-2.0) is loaded from jsDelivr at first use, pinned, so it never weighs on the page bundle.
const TF = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.2.4/dist/transformers.min.js";
const MODELS = {
  fast: { id: "Xenova/modnet", dtype: "q8", label: "MODNet portrait model (7 MB)", input: "input", output: "output", sigmoid: false },
} as const;
type Key = keyof typeof MODELS;
/* eslint-disable @typescript-eslint/no-explicit-any */
const cache: Partial<Record<Key, Promise<{ model: any; processor: any; tf: any }>>> = {};

function load(k: Key, onProgress: (p: number) => void) {
  return (cache[k] ??= (async () => {
    const tf: any = await import(/* webpackIgnore: true */ TF);
    const m = MODELS[k];
    const files: Record<string, [number, number]> = {};
    const progress_callback = (e: any) => {
      if (e.status !== "progress" || !e.total) return;
      files[e.file] = [e.loaded, e.total];
      const v = Object.values(files), done = v.reduce((s, x) => s + x[0], 0), all = v.reduce((s, x) => s + x[1], 0);
      onProgress(all ? done / all : 0);
    };
    const model = await tf.AutoModel.from_pretrained(m.id, { dtype: m.dtype, device: "wasm", progress_callback });
    const processor = await tf.AutoProcessor.from_pretrained(m.id, { progress_callback });
    return { model, processor, tf };
  })().catch((e) => { delete cache[k]; throw e; }));
}

export default function BackgroundRemover() {
  const [file, setFile] = useState<File | null>(null), [src, setSrc] = useState(""), [out, setOut] = useState<string>(""), k: Key = "fast";
  const [bg, setBg] = useState<"none" | "white" | "black" | "green">("none"), [stage, setStage] = useState<[string, number] | null>(null), [err, setErr] = useState("");
  const mask = useRef<ImageData | null>(null), img = useRef<HTMLImageElement | null>(null);
  useEffect(() => () => { if (src) URL.revokeObjectURL(src); }, [src]);

  const compose = (b = bg) => {
    const i = img.current, m = mask.current; if (!i || !m) return;
    const c = document.createElement("canvas"); c.width = i.naturalWidth; c.height = i.naturalHeight;
    const g = c.getContext("2d")!; g.drawImage(i, 0, 0);
    const px = g.getImageData(0, 0, c.width, c.height);
    for (let p = 0; p < m.data.length / 4; p++) px.data[p * 4 + 3] = m.data[p * 4];
    g.putImageData(px, 0, 0);
    if (b !== "none") { g.globalCompositeOperation = "destination-over"; g.fillStyle = { white: "#ffffff", black: "#000000", green: "#00b140" }[b]; g.fillRect(0, 0, c.width, c.height); }
    setOut(c.toDataURL(b === "none" ? "image/png" : "image/jpeg", 0.95));
  };

  const run = async (f = file, key = k) => {
    if (!f) return;
    setErr(""); setOut(""); mask.current = null; setStage(["Downloading the AI model, only the first time", 0]);
    try {
      const url = URL.createObjectURL(f); setSrc(url);
      const el = new Image(); el.src = url; await el.decode(); img.current = el;
      const { model, processor, tf } = await load(key, (p) => setStage(["Downloading the AI model, only the first time", p]));
      setStage(["Removing the background", 1]);
      await new Promise((r) => setTimeout(r, 30));
      const image = (await tf.RawImage.fromURL(url)).rgb(), m = MODELS[key];
      const { pixel_values } = await processor(image);
      const res = await model({ [m.input]: pixel_values });
      let t = res[m.output][0]; if (m.sigmoid) t = t.sigmoid();
      const raw = await tf.RawImage.fromTensor(t.mul(255).to("uint8")).resize(image.width, image.height);
      const rgba = new ImageData(image.width, image.height);
      for (let p = 0; p < raw.data.length; p++) rgba.data[p * 4] = raw.data[p * raw.channels];
      mask.current = rgba; compose();
    } catch (e) {
      setErr(/fetch|network|load/i.test(String(e)) ? "The AI model could not be downloaded. Check your connection and try again." : "This image could not be processed. Try a smaller JPG or PNG.");
    }
    setStage(null);
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="image/*" onFiles={(f) => { if (f[0]?.type.startsWith("image/")) { setFile(f[0]); run(f[0]); } }} title={file ? file.name : "Choose a photo or drop it here"} hint="Made for photos of people: portraits, selfies, profile and ID photos." />
      <div>
        <Segmented label="New background" value={bg} onChange={(v) => { setBg(v); compose(v); }} options={[["none", "None"], ["white", "White"], ["black", "Black"], ["green", "Green"]]} />
      </div>
      <Err msg={err} />
      {stage && (
        <div className="space-y-1.5" aria-live="polite">
          <div className="flex justify-between text-sm text-slate-600"><span>{stage[0]}…</span>{stage[1] < 1 && <span className="tabular-nums">{Math.round(stage[1] * 100)}%</span>}</div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={`live-bar h-full rounded-full bg-emerald-600 ${stage[1] >= 1 ? "animate-pulse" : ""}`} style={{ width: `${Math.max(4, stage[1] * 100)}%` }} /></div>
        </div>
      )}
      {src && (
        <div className="grid gap-3 sm:grid-cols-2">
          <figure className="space-y-1"><img src={src} alt="Original" className="max-h-96 w-full rounded-xl border border-slate-200 bg-slate-50 object-contain" /><figcaption className="text-center text-xs text-slate-500">Original</figcaption></figure>
          <figure className="space-y-1">
            <div className="flex max-h-96 min-h-[10rem] items-center justify-center overflow-hidden rounded-xl border border-slate-200" style={{ backgroundImage: "repeating-conic-gradient(#e2e8f0 0 25%, #fff 0 50%)", backgroundSize: "20px 20px" }}>
              {out ? <img src={out} alt="Background removed" className="live-in max-h-96 w-full object-contain" /> : <span className="text-sm text-slate-500">{stage ? "Working…" : "Result appears here"}</span>}
            </div>
            <figcaption className="text-center text-xs text-slate-500">Result</figcaption>
          </figure>
        </div>
      )}
      {out && <Button onClick={() => download(dataBlob(out), `${file!.name.replace(/\.[^.]+$/, "")}-no-bg.${bg === "none" ? "png" : "jpg"}`)}><Download className="h-4 w-4" />Download {bg === "none" ? "PNG" : "JPG"}</Button>}
      <Private />
    </div>
  );
}

function dataBlob(u: string) {
  const [h, b] = u.split(","), bin = atob(b), a = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
  return new Blob([a], { type: h.slice(5, h.indexOf(";")) });
}
