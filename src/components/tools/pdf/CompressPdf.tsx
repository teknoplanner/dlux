"use client";
import React, { useState } from "react";
import { Download } from "lucide-react";
import { Button, Segmented, Stat } from "@/components/ui/form";
import { baseName, kb } from "@/lib/tools/pdf";
import { Err, FileDrop, Private, Working, download, openPdf, renderPage, usePdf } from "./shared";

// Each level: render resolution (pixels per PDF point) and JPEG quality.
const LEVELS = { light: [2, 0.8, "Light"], medium: [1.5, 0.65, "Medium"], strong: [1.1, 0.5, "Strong"] } as const;
type Level = keyof typeof LEVELS;

export default function CompressPdf() {
  const pdf = usePdf();
  const [level, setLevel] = useState<Level>("medium"), [busy, setBusy] = useState(""), [out, setOut] = useState<Uint8Array | null>(null), [err, setErr] = useState("");

  const run = async () => {
    setErr(""); setOut(null);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const src = await openPdf(pdf.bytes!), doc = await PDFDocument.create(), [scale, q] = LEVELS[level];
      for (let i = 0; i < src.numPages; i++) {
        setBusy(`Compressing page ${i + 1} of ${src.numPages}…`);
        const page = await src.getPage(i + 1), vp = page.getViewport({ scale: 1 });
        const c = await renderPage(src, i, vp.width * scale);
        const jpg = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), "image/jpeg", q));
        const img = await doc.embedJpg(await jpg.arrayBuffer());
        doc.addPage([vp.width, vp.height]).drawImage(img, { x: 0, y: 0, width: vp.width, height: vp.height });
      }
      setOut(await doc.save());
    } catch (e) { setErr((e as Error).message || "This PDF could not be compressed."); }
    setBusy("");
  };
  const before = pdf.file?.size ?? 0, after = out?.length ?? 0, saved = before ? Math.round((1 - after / before) * 100) : 0;

  return (
    <div className="space-y-4">
      <FileDrop accept="application/pdf,.pdf" onFiles={(f) => { setOut(null); pdf.load(f[0]); }} title={pdf.file ? pdf.file.name : "Choose a PDF or drop it here"} hint={pdf.file ? `${pdf.total} pages · ${kb(before)}` : "Best for scanned documents and PDFs full of photos."} />
      <Err msg={pdf.err || err} />
      {pdf.opening && <Working text="Opening PDF…" />}
      {pdf.total > 0 && (
        <div className="live-in space-y-4">
          <Segmented label="Compression" value={level} onChange={(v) => { setLevel(v); setOut(null); }} options={(Object.keys(LEVELS) as Level[]).map((k) => [k, LEVELS[k][2]] as const)} />
          {busy ? <Working text={busy} /> : <Button onClick={run} className="w-full sm:w-auto">Compress PDF</Button>}
          {out && (
            <div className="live-in space-y-3">
              <div className="stagger grid grid-cols-3 gap-3">
                <Stat label="Before" value={kb(before)} />
                <Stat label="After" value={kb(after)} strong />
                <Stat label="Saved" value={saved > 0 ? `${saved}%` : "0%"} />
              </div>
              {saved <= 0
                ? <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">This PDF is already small, so compressing made it bigger. Keep your original, or try Strong.</p>
                : <Button onClick={() => download(out, `${baseName(pdf.file!.name)}-compressed.pdf`)}><Download className="h-4 w-4" />Download compressed PDF</Button>}
            </div>
          )}
          <p className="text-sm text-slate-600">Pages are saved as images, which shrinks scans and photos a lot. Text in the result cannot be selected or searched, so keep the original if you need that.</p>
        </div>
      )}
      <Private />
    </div>
  );
}
