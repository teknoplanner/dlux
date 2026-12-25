"use client";
import React, { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Button, CopyButton, Input, Segmented, Select, Slider } from "@/components/ui/form";
import { buildIco, cover, zipStore } from "@/lib/tools/x5";
import { Err, FileDrop, download } from "../pdf/shared";
import { CodeBox, ColorField, Note, canvas, checker, toBlob, usePic } from "./shared";

const SIZES: [number, string][] = [[16, "favicon-16x16.png"], [32, "favicon-32x32.png"], [48, "favicon-48x48.png"], [180, "apple-touch-icon.png"], [192, "icon-192.png"], [512, "icon-512.png"]];
const TAGS = `<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">`;
const FONTS = [["Arial, Helvetica, sans-serif", "Sans"], ["Georgia, 'Times New Roman', serif", "Serif"], ["'Courier New', monospace", "Mono"]] as const;
export default function FaviconGenerator() {
  const { pic, err, load } = usePic(), [src, setSrc] = useState<"letter" | "image">("letter"), [t, setT] = useState("D"), [font, setFont] = useState<string>(FONTS[0][0]), [fg, setFg] = useState("#ffffff"), [bg, setBg] = useState("#047857");
  const [shape, setShape] = useState<"square" | "round" | "circle">("round"), [fill, setFill] = useState<"none" | "color">("none"), [size, setSize] = useState(70), [urls, setUrls] = useState<Record<number, string>>({}), [bad, setBad] = useState("");
  const image = src === "image", ready = image ? !!pic : !!t.trim();
  const draw = (s: number) => {
    const [c, g] = canvas(s, s), r = shape === "circle" ? s / 2 : shape === "round" ? s * 0.2 : 0;
    if (r) { g.beginPath(); g.moveTo(r, 0); g.arcTo(s, 0, s, s, r); g.arcTo(s, s, 0, s, r); g.arcTo(0, s, 0, 0, r); g.arcTo(0, 0, s, 0, r); g.clip(); }
    if (!image || fill === "color") { g.fillStyle = bg; g.fillRect(0, 0, s, s); }
    if (image && pic) {
      if (fill === "color") { const k = (s * size) / 100 / Math.max(pic.w, pic.h); g.drawImage(pic.img, (s - pic.w * k) / 2, (s - pic.h * k) / 2, pic.w * k, pic.h * k); }
      else { const q = cover(pic.w, pic.h, s, s); g.drawImage(pic.img, q.x, q.y, q.w, q.h, 0, 0, s, s); }
    } else {
      let fs = (s * size) / 100; g.font = `bold ${fs}px ${font}`; const w = g.measureText(t).width; if (w > s * 0.9) { fs *= (s * 0.9) / w; g.font = `bold ${fs}px ${font}`; }
      const m = g.measureText(t); g.fillStyle = fg; g.textAlign = "center"; g.fillText(t, s / 2, s / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
    }
    return c;
  };
  useEffect(() => { setUrls(ready ? Object.fromEntries(SIZES.map(([s]) => [s, draw(s).toDataURL()])) : {}); }, [pic, src, t, font, fg, bg, shape, fill, size, ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const bytes = async (s: number) => { const b = await toBlob(draw(s)); if (!b) throw new Error("Your browser could not create the icons."); return new Uint8Array(await b.arrayBuffer()); };
  const ico = async () => buildIco(await Promise.all([16, 32, 48].map(async (s) => ({ size: s, data: await bytes(s) }))));
  const run = (f: () => Promise<void>) => () => { setBad(""); f().catch((e) => setBad((e as Error).message)); };
  const saveIco = run(async () => download(new Blob([await ico()], { type: "image/x-icon" }), "favicon.ico"));
  const saveZip = run(async () => {
    const files = await Promise.all(SIZES.map(async ([s, name]) => ({ name, data: await bytes(s) }))), enc = (s: string) => new TextEncoder().encode(s);
    const manifest = JSON.stringify({ name: "", short_name: "", icons: [192, 512].map((s) => ({ src: `/icon-${s}.png`, sizes: `${s}x${s}`, type: "image/png" })), theme_color: bg, background_color: "#ffffff", display: "standalone" }, null, 2);
    download(new Blob([zipStore([{ name: "favicon.ico", data: await ico() }, ...files, { name: "site.webmanifest", data: enc(manifest) }, { name: "head-tags.html", data: enc(TAGS) }])], { type: "application/zip" }), "favicon.zip");
  });
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <Segmented label="Make it from" value={src} onChange={setSrc} options={[["letter", "Letter"], ["image", "Image"]]} />
          {image ? (
            <>
              <FileDrop accept="image/*" onFiles={(f) => load(f[0])} title={pic ? pic.name : "Choose a logo or drop it here"} hint={pic ? `${pic.w} × ${pic.h} px` : "A square PNG or SVG of 512 px or more works best."} />
              <Err msg={err} />
              <Segmented label="Background" value={fill} onChange={setFill} options={[["none", "Fill the icon"], ["color", "Add a color behind"]]} />
            </>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <Input label="Letters or emoji" value={t} maxLength={4} onChange={(e) => setT(e.target.value)} />
              <Select label="Font" value={font} onChange={setFont} options={FONTS} />
              <ColorField label="Letter color" value={fg} onChange={setFg} className="col-span-2" />
            </div>
          )}
          {(!image || fill === "color") && <><ColorField label="Background color" value={bg} onChange={setBg} /><Slider label="Size inside the icon" value={size} onChange={setSize} min={30} max={100} format={(v) => `${v}%`} /></>}
          <Segmented label="Shape" value={shape} onChange={setShape} options={[["square", "Square"], ["round", "Rounded"], ["circle", "Circle"]]} />
        </div>
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <div className="flex items-end bg-slate-200 px-3 pt-3"><div className="flex min-w-0 max-w-[14rem] flex-1 items-center gap-2 rounded-t-lg bg-white px-3 py-2 text-sm text-slate-800">{urls[32] ? <img src={urls[32]} alt="" className="h-4 w-4" /> : <span className="h-4 w-4 rounded bg-slate-200" />}<span className="truncate">Your website</span></div></div>
            <div className="flex min-h-[13rem] flex-wrap items-end justify-center gap-5 bg-white p-5">
              {ready ? [[180, 112], [48, 48], [32, 32], [16, 16]].map(([k, px]) => urls[k] && <figure key={k} className="text-center"><img src={urls[k]} alt={`Icon at ${px} pixels`} width={px} height={px} className={`mx-auto ${shape === "square" && image ? checker : ""}`} /><figcaption className="mt-2 text-xs text-slate-600">{k} px</figcaption></figure>) : <p className="self-center text-sm text-slate-600">{image ? "Choose an image to see the icon." : "Type a letter to see the icon."}</p>}
            </div>
          </div>
          <div className="flex flex-wrap gap-2"><Button className="flex-1" onClick={saveZip} disabled={!ready}><Download className="h-4 w-4" />Download all (ZIP)</Button><Button variant="secondary" onClick={saveIco} disabled={!ready}>favicon.ico only</Button></div>
          <Err msg={bad} />
          <Note>The ICO holds 16, 32 and 48 px. The ZIP adds PNG files up to 512 px, a web manifest and the HTML tags. Everything is made on your device.</Note>
        </div>
      </div>
      <div className="space-y-2"><div className="flex items-center justify-between gap-2"><h3 className="text-sm font-semibold text-slate-800">Paste this in the head of your page</h3><CopyButton text={TAGS} /></div><CodeBox code={TAGS} label="HTML tags" /></div>
    </div>
  );
}
