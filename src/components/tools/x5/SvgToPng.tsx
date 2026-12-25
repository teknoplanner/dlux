"use client";
import React, { useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Button, Input, Segmented, Textarea } from "@/components/ui/form";
import { baseName, kb } from "@/lib/tools/pdf";
import { svgSize } from "@/lib/tools/x5";
import { Err, FileDrop, download } from "../pdf/shared";
import { ColorField, Note, checker, svgToCanvas, toBlob } from "./shared";

const SAMPLE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80" width="120" height="80">
  <path d="M10 70 45 20l22 30 13-16 30 36z" fill="#047857"/>
  <circle cx="88" cy="20" r="10" fill="#f59e0b"/>
</svg>`;
export default function SvgToPng() {
  const [svg, setSvg] = useState(SAMPLE), [name, setName] = useState(""), [scale, setScale] = useState("4"), [custom, setCustom] = useState("1024"), [bgOn, setBgOn] = useState<"clear" | "color">("clear"), [bg, setBg] = useState("#ffffff");
  const [out, setOut] = useState<{ url: string; blob: Blob } | null>(null), [err, setErr] = useState("");
  const base = useMemo(() => svgSize(svg), [svg]);
  const w = base ? Math.round(scale === "custom" ? +custom : base.w * +scale) : 0, h = base ? Math.max(1, Math.round((w * base.h) / base.w)) : 0;
  useEffect(() => {
    if (!svg.trim()) { setOut(null); return setErr(""); }
    if (!base) { setOut(null); return setErr("This does not look like SVG code. It should start with an <svg> tag."); }
    if (!(w >= 1) || w > 8192 || h > 8192) { setOut(null); return setErr("Width and height must be between 1 and 8,192 pixels."); }
    let live = true, url = "";
    const id = setTimeout(async () => {
      try {
        const b = await toBlob(await svgToCanvas(svg, w, h, bgOn === "color" ? bg : "")); if (!live) return;
        if (!b) throw new Error("Your browser could not create a picture this large. Try a smaller size.");
        url = URL.createObjectURL(b); setOut({ url, blob: b }); setErr("");
      } catch (e) { if (live) { setOut(null); setErr((e as Error).message); } }
    }, 200);
    return () => { live = false; clearTimeout(id); if (url) URL.revokeObjectURL(url); };
  }, [svg, base, w, h, bgOn, bg]);
  const file = async (f?: File) => {
    if (!f) return;
    if (f.size > 10e6) return setErr("This file is larger than 10 MB.");
    setName(f.name); setSvg(await f.text());
  };
  return (
    <div className="space-y-5">
      <FileDrop accept=".svg,image/svg+xml" onFiles={(f) => file(f[0])} title={name || "Choose an SVG file"} hint={base ? `Drawn size ${Math.round(base.w * 100) / 100} × ${Math.round(base.h * 100) / 100} px` : "Or paste the code below."} />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <Segmented label="PNG size" value={scale} onChange={setScale} options={[["1", "1×"], ["2", "2×"], ["4", "4×"], ["8", "8×"], ["custom", "Width"]]} />
          {scale === "custom" && <Input label="Width" type="number" suffix="px" min={1} max={8192} value={custom} onChange={(e) => setCustom(e.target.value)} />}
          <Segmented label="Background" value={bgOn} onChange={setBgOn} options={[["clear", "Transparent"], ["color", "Color"]]} />
          {bgOn === "color" && <ColorField label="Background color" value={bg} onChange={setBg} />}
          <Textarea label="SVG code" value={svg} onChange={(e) => { setSvg(e.target.value); setName(""); }} spellCheck={false} rows={8} className="[&_textarea]:font-mono" />
        </div>
        <div className="space-y-3 lg:sticky lg:top-24 lg:self-start">
          <div className={`flex min-h-[14rem] items-center justify-center rounded-2xl border border-slate-200 p-4 ${checker}`}>{out && <img src={out.url} alt="Preview of the PNG" className="max-h-80 max-w-full object-contain" />}</div>
          <Err msg={err} />
          {out && <p className="font-display text-2xl font-bold tabular-nums text-slate-900" aria-live="polite">{w} × {h} px <span className="text-base font-semibold text-slate-600">{kb(out.blob.size)}</span></p>}
          <Button className="w-full" disabled={!out} onClick={() => out && download(out.blob, `${name ? baseName(name) : "image"}-${w}x${h}.png`)}><Download className="h-4 w-4" />Download PNG</Button>
          <Note>The SVG is drawn as a picture, so scripts in it never run and files it links to on other sites are not loaded. Fonts must be installed on your device or converted to paths.</Note>
        </div>
      </div>
    </div>
  );
}
