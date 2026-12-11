"use client";
import React, { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { Button, Segmented } from "@/components/ui/form";
import { baseName, kb } from "@/lib/tools/pdf";
import { Err, FileDrop, Private, Working, download, openPdf, renderPage } from "./shared";

type Out = { url: string; blob: Blob };

export default function PdfToImages() {
  const [file, setFile] = useState<File | null>(null), [fmt, setFmt] = useState<"jpeg" | "png">("jpeg"), [q, setQ] = useState<"1" | "2" | "3">("2");
  const [outs, setOuts] = useState<Out[]>([]), [total, setTotal] = useState(0), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const job = useRef(0);
  useEffect(() => () => { job.current++; }, []);

  const convert = async (f = file) => {
    if (!f) return;
    const id = ++job.current;
    setErr(""); setOuts((old) => { old.forEach((o) => URL.revokeObjectURL(o.url)); return []; }); setBusy(true);
    try {
      const doc = await openPdf(await f.arrayBuffer());
      setTotal(doc.numPages);
      for (let i = 0; i < doc.numPages && id === job.current; i++) {
        const page = await doc.getPage(i + 1);
        const c = await renderPage(doc, i, page.getViewport({ scale: 1 }).width * +q);
        // pdf.js paints a white page background, so JPG needs no extra fill.
        const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), `image/${fmt}`, 0.9));
        if (id === job.current) setOuts((o) => [...o, { blob, url: URL.createObjectURL(blob) }]);
      }
    } catch (e) { setErr((e as Error).message); }
    if (id === job.current) setBusy(false);
  };
  const ext = fmt === "jpeg" ? "jpg" : "png", name = (i: number) => `${baseName(file?.name ?? "page")}-${i + 1}.${ext}`;
  const all = async () => { for (let i = 0; i < outs.length; i++) { download(outs[i].blob, name(i)); await new Promise((r) => setTimeout(r, 350)); } };

  return (
    <div className="space-y-4">
      <FileDrop accept="application/pdf,.pdf" onFiles={(f) => { setFile(f[0]); convert(f[0]); }} title={file ? file.name : "Choose a PDF or drop it here"} hint={file ? `${total || "…"} pages · ${kb(file.size)}` : "Every page becomes an image you can download."} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Segmented label="Format" value={fmt} onChange={setFmt} options={[["jpeg", "JPG"], ["png", "PNG"]]} />
        <Segmented label="Quality" value={q} onChange={setQ} options={[["1", "Normal"], ["2", "High"], ["3", "Print"]]} />
      </div>
      {file && !busy && <Button variant="secondary" onClick={() => convert()}>Convert again with these settings</Button>}
      <Err msg={err} />
      {busy && <Working text={`Converting page ${Math.min(outs.length + 1, total || 1)} of ${total || "…"}`} />}
      {outs.length > 0 && (
        <div className="live-in space-y-3">
          {!busy && outs.length > 1 && <Button onClick={all}><Download className="h-4 w-4" />Download all {outs.length} images</Button>}
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {outs.map((o, i) => (
              <li key={o.url} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <img src={o.url} alt={`Page ${i + 1}`} className="thumb-in aspect-[3/4] w-full bg-slate-50 object-contain" />
                <button type="button" onClick={() => download(o.blob, name(i))} className="flex min-h-[44px] w-full items-center justify-center gap-1.5 border-t border-slate-100 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"><Download className="h-4 w-4" aria-hidden />Page {i + 1} · {kb(o.blob.size)}</button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <Private />
    </div>
  );
}
