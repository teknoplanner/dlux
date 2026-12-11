"use client";
import React, { useState } from "react";
import { FileCheck2, FileDown, FileUp, Lock } from "lucide-react";
import type { PDFDocumentProxy } from "pdfjs-dist";

let lib: Promise<typeof import("pdfjs-dist")> | null = null;
// pdf.js is large, so it loads only when a PDF tool needs it. The worker is copied to /public at build time.
export function pdfjs() {
  return (lib ??= import("pdfjs-dist").then((m) => { m.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js"; return m; }));
}
export async function openPdf(bytes: ArrayBuffer): Promise<PDFDocumentProxy> {
  const m = await pdfjs();
  try { return await m.getDocument({ data: new Uint8Array(bytes.slice(0)) }).promise; }
  catch (e) { throw new Error((e as Error).name === "PasswordException" ? "This PDF is password protected. Remove the password first, then try again." : "This file could not be read as a PDF."); }
}
/** Render one page (0-based) to a canvas of the given CSS width. */
export async function renderPage(doc: PDFDocumentProxy, i: number, width: number, dpr = 1) {
  const page = await doc.getPage(i + 1);
  const v1 = page.getViewport({ scale: 1 });
  const vp = page.getViewport({ scale: (width / v1.width) * dpr });
  const c = document.createElement("canvas");
  c.width = Math.round(vp.width); c.height = Math.round(vp.height);
  await page.render({ canvasContext: c.getContext("2d")!, viewport: vp }).promise;
  return c;
}

export async function loadPdfLib(bytes: ArrayBuffer) {
  const { PDFDocument } = await import("pdf-lib");
  try { return await PDFDocument.load(bytes); }
  catch (e) {
    if (/encrypt/i.test((e as Error).message)) throw new Error("This PDF is password protected. Remove the password first, then try again.");
    throw new Error("This file could not be read as a PDF.");
  }
}

export function download(data: Blob | Uint8Array, name: string) {
  const blob = data instanceof Blob ? data : new Blob([data as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export function FileDrop({ accept, multiple, onFiles, title, hint }: { accept: string; multiple?: boolean; onFiles: (f: File[]) => void; title: string; hint: string }) {
  const [over, setOver] = useState(false);
  const loaded = !title.startsWith("Choose"); // every caller's empty-state title starts with "Choose"
  const Icon = over ? FileDown : loaded ? FileCheck2 : FileUp;
  return (
    <label
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); onFiles([...e.dataTransfer.files]); }}
      className={`group relative flex cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed p-6 text-center transition-[border-color,background-color,min-height] duration-300 focus-within:border-emerald-600 ${loaded ? "min-h-[7rem]" : "min-h-[10rem]"} ${over ? "border-emerald-600 bg-emerald-50" : loaded ? "border-emerald-300 bg-emerald-50/40 hover:border-emerald-600" : "border-slate-300 bg-slate-50 hover:border-emerald-600 hover:bg-white"}`}>
      <span key={`${over}${title}`} className={`drop-icon flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 ${over ? "drop-over" : loaded ? "drop-pop" : ""}`}>
        <Icon className="h-6 w-6 text-emerald-700" aria-hidden />
      </span>
      <span className="max-w-full truncate font-semibold text-slate-900">{over ? "Drop to add" : title}</span>
      <span className="text-sm text-slate-600">{hint}</span>
      <input type="file" accept={accept} multiple={multiple} className="sr-only" onChange={(e) => { onFiles([...(e.target.files ?? [])]); e.target.value = ""; }} />
    </label>
  );
}

export const Private: React.FC = () => (
  <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-500"><Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />Files are processed in your browser and never uploaded. Large files can be slow on older phones.</p>
);

export const Err: React.FC<{ msg: string }> = ({ msg }) => (msg ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{msg}</p> : null);

export const Working: React.FC<{ text: string }> = ({ text }) => (
  <div className="live-in space-y-2" aria-live="polite">
    <p className="flex items-center gap-2 text-sm text-slate-600"><span className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-700 border-t-transparent" aria-hidden />{text}</p>
    <span className="work-track block h-1 overflow-hidden rounded-full bg-emerald-100" aria-hidden><span className="work-bar block h-full w-1/3 rounded-full bg-emerald-600" /></span>
  </div>
);

/** Load one PDF: bytes for pdf-lib, page count, and (optionally) thumbnails rendered one by one. */
export function usePdf(thumbWidth = 0) {
  const [file, setFile] = useState<File | null>(null), [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [total, setTotal] = useState(0), [thumbs, setThumbs] = useState<string[]>([]), [opening, setOpening] = useState(false), [err, setErr] = useState("");
  const job = React.useRef(0);
  React.useEffect(() => () => { job.current++; }, []);
  const load = async (f?: File) => {
    if (!f) return;
    const id = ++job.current;
    setErr(""); setThumbs([]); setTotal(0); setOpening(true);
    try {
      const b = await f.arrayBuffer(), doc = await openPdf(b);
      setFile(f); setBytes(b); setTotal(doc.numPages); setOpening(false);
      for (let i = 0; thumbWidth && i < doc.numPages && id === job.current; i++) {
        const url = (await renderPage(doc, i, thumbWidth, 1.5)).toDataURL("image/jpeg", 0.7);
        if (id === job.current) setThumbs((t) => [...t, url]);
      }
    } catch (e) { setErr((e as Error).message); setOpening(false); }
  };
  return { file, bytes, total, thumbs, opening, err, setErr, load };
}
