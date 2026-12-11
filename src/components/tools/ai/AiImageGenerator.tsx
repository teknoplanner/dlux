"use client";
import React, { useEffect, useState } from "react";
import { Button, Segmented, Select, Textarea } from "@/components/ui/form";
import { AiLimitError, aiImage, secondsLeft } from "@/lib/tools/ai";
import { randInt } from "@/lib/tools/calc";

const SIZES = { square: [1024, 1024, "Square 1:1"], portrait: [768, 1344, "Portrait 9:16"], landscape: [1344, 768, "Landscape 16:9"] } as const;
const STYLES = [["", "No style"], ["photorealistic, natural light, 35mm photo", "Photo"], ["anime style, vibrant colors", "Anime"], ["3D render, Pixar style", "3D cartoon"], ["digital painting, concept art", "Digital art"], ["watercolor painting", "Watercolor"], ["pixel art, 16-bit", "Pixel art"], ["flat vector illustration, minimal", "Flat illustration"], ["minimalist logo, flat, centered, white background", "Logo idea"]] as const;

export default function AiImageGenerator() {
  const [p, setP] = useState(""), [style, setStyle] = useState(""), [size, setSize] = useState<keyof typeof SIZES>("square");
  const [src, setSrc] = useState(""), [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle"), [wait, setWait] = useState(0), [err, setErr] = useState("");
  useEffect(() => { setWait(secondsLeft("image")); const id = setInterval(() => setWait(secondsLeft("image")), 1000); return () => clearInterval(id); }, []);
  useEffect(() => () => { if (src) URL.revokeObjectURL(src); }, [src]);
  const go = async () => {
    const [w, h] = SIZES[size];
    setErr(""); setState("loading");
    try {
      const blob = await aiImage(style ? `${p.trim()}, ${style}` : p.trim(), { width: w, height: h, seed: randInt(1, 999999999) });
      setSrc(URL.createObjectURL(blob)); setState("done");
    } catch (e) {
      setState("error");
      if (e instanceof AiLimitError) { localStorage.setItem("ai-last-image", String(Date.now() - (45 - e.retryAfter) * 1000)); setErr(`The free AI service allows one image every 45 seconds per visitor. Try again in ${e.retryAfter} s.`); }
      else setErr((e as Error).message === "Failed to fetch" ? "Could not reach the AI service. Check your connection and try again." : (e as Error).message);
    } finally { setWait(secondsLeft("image")); }
  };
  const save = () => { const a = document.createElement("a"); a.href = src; a.download = "ai-image.jpg"; a.click(); };
  return (
    <div className="space-y-4">
      <Textarea label="Describe the image" rows={3} maxLength={500} value={p} onChange={(e) => setP(e.target.value)} placeholder="A cozy cat café on a rainy evening in Tokyo, warm lights" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Style" value={style} onChange={setStyle} options={STYLES} />
        <Segmented label="Shape" value={size} onChange={setSize} options={Object.entries(SIZES).map(([k, v]) => [k as keyof typeof SIZES, v[2].split(" ")[0]] as const)} />
      </div>
      <Button onClick={go} disabled={!p.trim() || state === "loading" || wait > 0} className="w-full sm:w-auto">
        {state === "loading" ? "Creating…" : wait > 0 ? `Ready in ${wait} s` : "Create image"}
      </Button>
      <div aria-live="polite">
        {state === "loading" && <p className="animate-pulse text-sm text-slate-600">Drawing your image. This usually takes 10 to 40 seconds.</p>}
        {src && state !== "loading" && (
          <div className="space-y-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={p} className="w-full max-w-xl rounded-2xl border border-slate-200 bg-slate-50" />
            <Button variant="secondary" onClick={save}>Download</Button>
          </div>
        )}
        {err && <p role="alert" className="text-sm text-rose-700">{err}</p>}
      </div>
      <p className="text-xs text-slate-600">Powered by the free <a href="https://pollinations.ai" target="_blank" rel="noopener" className="underline">Pollinations.ai</a> API with its safe-content filter on. One image every 45 seconds per visitor. Your prompt is sent to their service.</p>
    </div>
  );
}
