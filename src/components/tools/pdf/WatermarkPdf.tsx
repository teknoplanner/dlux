"use client";
import React, { useState } from "react";
import { Button, Input, Segmented, Slider } from "@/components/ui/form";
import { baseName, centeredRotated, kb } from "@/lib/tools/pdf";
import { Err, FileDrop, Private, Working, download, loadPdfLib, usePdf } from "./shared";

const COLORS = { gray: [0.45, 0.45, 0.45], red: [0.8, 0.1, 0.1], blue: [0.1, 0.3, 0.8] } as const;

export default function WatermarkPdf() {
  const pdf = usePdf(260);
  const [text, setText] = useState("CONFIDENTIAL"), [angle, setAngle] = useState<"45" | "0">("45"), [color, setColor] = useState<keyof typeof COLORS>("gray");
  const [opacity, setOpacity] = useState(20), [scale, setScale] = useState(60), [busy, setBusy] = useState(false), [err, setErr] = useState("");

  const save = async () => {
    setErr(""); setBusy(true);
    try {
      const { StandardFonts, rgb, degrees } = await import("pdf-lib");
      const doc = await loadPdfLib(pdf.bytes!), font = await doc.embedFont(StandardFonts.HelveticaBold), t = text.trim();
      for (const p of doc.getPages()) {
        const box = p.getCropBox(), deg = +angle;
        const span = deg ? Math.hypot(box.width, box.height) : box.width;
        const fs = (span * scale) / 100 / font.widthOfTextAtSize(t, 1), tw = font.widthOfTextAtSize(t, fs), th = font.heightAtSize(fs, { descender: false });
        const { x, y } = centeredRotated(box.x + box.width / 2, box.y + box.height / 2, tw, th, deg);
        p.drawText(t, { x, y, size: fs, font, color: rgb(COLORS[color][0], COLORS[color][1], COLORS[color][2]), opacity: opacity / 100, rotate: degrees(deg) });
      }
      download(await doc.save(), `${baseName(pdf.file!.name)}-watermarked.pdf`);
    } catch (e) {
      setErr(/cannot encode/i.test((e as Error).message) ? "The watermark font supports Latin letters only. Remove emoji or non-Latin characters." : (e as Error).message);
    }
    setBusy(false);
  };
  const [r, g, b] = COLORS[color].map((v) => Math.round(v * 255));

  return (
    <div className="space-y-4">
      <FileDrop accept="application/pdf,.pdf" onFiles={(f) => pdf.load(f[0])} title={pdf.file ? pdf.file.name : "Choose a PDF or drop it here"} hint={pdf.file ? `${pdf.total} pages · ${kb(pdf.file.size)}` : "Stamp CONFIDENTIAL, DRAFT, COPY or your name on every page."} />
      <Err msg={pdf.err || err} />
      {pdf.opening && <Working text="Opening PDF…" />}
      {pdf.total > 0 && (
        <div className="live-in grid gap-5 md:grid-cols-[1fr_16rem]">
          <div className="space-y-4">
            <Input label="Watermark text" value={text} maxLength={40} onChange={(e) => setText(e.target.value)} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Segmented label="Direction" value={angle} onChange={setAngle} options={[["45", "Diagonal"], ["0", "Straight"]]} />
              <Segmented label="Color" value={color} onChange={setColor} options={[["gray", "Gray"], ["red", "Red"], ["blue", "Blue"]]} />
            </div>
            <Slider label="Opacity" value={opacity} min={5} max={80} onChange={setOpacity} format={(v) => `${v}%`} />
            <Slider label="Size" value={scale} min={20} max={90} onChange={setScale} format={(v) => `${v}%`} />
            {busy ? <Working text="Adding watermark…" /> : <Button onClick={save} disabled={!text.trim()} className="w-full sm:w-auto">Add watermark to {pdf.total} page{pdf.total > 1 ? "s" : ""}</Button>}
          </div>
          <figure aria-label="Preview of the first page" className="relative mx-auto w-full max-w-[16rem] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            {pdf.thumbs[0] ? <img src={pdf.thumbs[0]} alt="" className="block w-full" /> : <span className="block aspect-[3/4] animate-pulse bg-slate-100" />}
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
              <span className="whitespace-nowrap font-bold" style={{ transform: `rotate(-${angle}deg)`, color: `rgb(${r},${g},${b})`, opacity: opacity / 100, fontSize: `${(scale / 100) * (angle === "45" ? 300 : 230) / Math.max(4, text.trim().length) * 1.7}px` }}>{text.trim()}</span>
            </span>
          </figure>
        </div>
      )}
      <Private />
    </div>
  );
}
