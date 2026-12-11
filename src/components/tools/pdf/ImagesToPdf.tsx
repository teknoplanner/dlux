"use client";
import React, { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { Button, Segmented } from "@/components/ui/form";
import { fitImage, PAGE_SIZES } from "@/lib/tools/pdf";
import { Err, FileDrop, Private, Working, download } from "./shared";

type Item = { id: string; file: File; url: string };

// PNG goes in as is. Everything else is redrawn to JPEG, which also applies the phone camera's EXIF rotation.
async function toEmbeddable(f: File): Promise<{ bytes: ArrayBuffer; png: boolean }> {
  if (f.type === "image/png") return { bytes: await f.arrayBuffer(), png: true };
  const bmp = await createImageBitmap(f), c = document.createElement("canvas");
  c.width = bmp.width; c.height = bmp.height;
  const ctx = c.getContext("2d")!; ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(bmp, 0, 0);
  const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.92));
  return { bytes: await blob.arrayBuffer(), png: false };
}

export default function ImagesToPdf() {
  const [items, setItems] = useState<Item[]>([]), [size, setSize] = useState<keyof typeof PAGE_SIZES>("a4"), [margin, setMargin] = useState<"0" | "20" | "40">("20");
  const [busy, setBusy] = useState(""), [err, setErr] = useState("");
  useEffect(() => () => items.forEach((i) => URL.revokeObjectURL(i.url)), []); // eslint-disable-line react-hooks/exhaustive-deps
  const add = (files: File[]) => {
    const imgs = files.filter((f) => f.type.startsWith("image/"));
    setErr(imgs.length < files.length ? "Only images can be added. Other files were skipped." : "");
    setItems((x) => [...x, ...imgs.map((f) => ({ id: `${f.name}-${Math.random()}`, file: f, url: URL.createObjectURL(f) }))]);
  };
  const move = (i: number, d: number) => setItems((x) => { const y = [...x]; [y[i], y[i + d]] = [y[i + d], y[i]]; return y; });
  const make = async () => {
    setErr(""); setBusy("Building PDF…");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const doc = await PDFDocument.create();
      for (const it of items) {
        const { bytes, png } = await toEmbeddable(it.file);
        const img = png ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
        const b = fitImage(img.width, img.height, size, +margin);
        doc.addPage([b.pw, b.ph]).drawImage(img, { x: b.x, y: b.y, width: b.dw, height: b.dh });
      }
      download(await doc.save(), items.length === 1 ? `${items[0].file.name.replace(/\.[^.]+$/, "")}.pdf` : "images.pdf");
    } catch { setErr("One of the images could not be read. Try saving it as JPG or PNG first."); }
    setBusy("");
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="image/*" multiple onFiles={add} title={items.length ? "Add more images" : "Choose images or drop them here"} hint="JPG, PNG, WebP. One image per page, in the order shown." />
      <Err msg={err} />
      {items.length > 0 && (
        <ol className="live-in grid grid-cols-2 gap-3 sm:grid-cols-4">
          {items.map((it, i) => (
            <li key={it.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="relative">
                <img src={it.url} alt={it.file.name} className="aspect-[3/4] w-full bg-slate-50 object-contain" />
                <span className="absolute left-1.5 top-1.5 rounded-md bg-slate-900/80 px-1.5 text-xs tabular-nums text-white">{i + 1}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100">
                <button type="button" aria-label="Move earlier" disabled={i === 0} onClick={() => move(i, -1)} className="flex h-11 flex-1 items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-30"><ArrowLeft className="h-4 w-4" /></button>
                <button type="button" aria-label={`Remove ${it.file.name}`} onClick={() => { URL.revokeObjectURL(it.url); setItems((x) => x.filter((y) => y.id !== it.id)); }} className="flex h-11 flex-1 items-center justify-center text-slate-600 hover:bg-red-50 hover:text-red-700"><X className="h-4 w-4" /></button>
                <button type="button" aria-label="Move later" disabled={i === items.length - 1} onClick={() => move(i, 1)} className="flex h-11 flex-1 items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-30"><ArrowRight className="h-4 w-4" /></button>
              </div>
            </li>
          ))}
        </ol>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Segmented label="Page size" value={size} onChange={setSize} options={[["a4", "A4"], ["letter", "Letter"], ["fit", "Same as image"]]} />
        <Segmented label="Margin" value={margin} onChange={setMargin} options={[["0", "None"], ["20", "Small"], ["40", "Large"]]} />
      </div>
      {busy ? <Working text={busy} /> : <Button onClick={make} disabled={!items.length} className="w-full sm:w-auto">{items.length ? `Create PDF (${items.length} page${items.length > 1 ? "s" : ""})` : "Add images first"}</Button>}
      <Private />
    </div>
  );
}
